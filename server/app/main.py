from fastapi import FastAPI, UploadFile, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi import Depends
from app.config import CORS_ORIGINS

from app.database import get_db, Session
from app.llm import get_text_from_llm, LLMError, get_explanation_from_llm
# from app.schemas import Menu #note: from app import models, schema --> use models.Menu and schemas.Menu to avoid overwriting each other
from app import models
from app import schemas
from sqlalchemy import select, update

from uuid import UUID
from app.auth import get_current_user #fastapi runs the auth check before the route body, and a 401 stops the request before the query runs

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

@app.get("/hello")
def greet():
    return {"message": "Hello World!"}



@app.post('/api/photos')
def create_upload(photo: UploadFile, user_id: UUID = Depends(get_current_user)):

    # uploading file with NO filename
    if not photo.filename:
        raise HTTPException(status_code=400, detail='Upload file missing a file name')

    # uploading file with unsupported media type
    if photo.content_type not in ('image/jpeg', 'image/png'):
        raise HTTPException(status_code=415, detail='Image type not supported. Must be .PNG or .JPG')

    content_bytes = photo.file.read()

    try:
        menu = get_text_from_llm(content_bytes, photo.content_type)

    except LLMError as e:
        raise HTTPException(status_code=502, detail=f"Error is: {e}")

    if not menu.is_special:
        raise HTTPException(status_code=422, detail='Image uploaded is not a menu.')
    
    return {"original": photo.filename, "file_size": photo.size, "content_type": photo.content_type, "menu": menu, "successful": True}


@app.post("/api/menus")
def create_menu(confirmed_menu: schemas.ConfirmedMenu, db: Session = Depends(get_db), user_id: UUID = Depends(get_current_user)):
    #confirmed_menu.specials has a min_length of 1, FastAPI will return 422 if user sends a menu with 0 specials

    #pydantic models describe JSON, SQLAlchemy models describe tables
    db_menu = models.Menu(day=confirmed_menu.day, user_id=user_id)
    for index, s in enumerate(confirmed_menu.specials):
        special = models.Special(sentence=s.sentence, price=s.price, position=index)
        db_menu.specials.append(special) 
    
    #db.add() only accepts SQLAlchemy model instances
    db.add(db_menu)
    db.commit() #postgres assigns id after commit
    db.refresh(db_menu) #reload the db_menu object's columns, so it now has id

    return {"id": db_menu.id}



@app.get("/api/menus/latest", response_model=schemas.SavedMenu | None)
def get_latest_menu(db: Session = Depends(get_db), user_id: UUID = Depends(get_current_user)):

    stmt = select(models.Menu).where(models.Menu.user_id==user_id).order_by(models.Menu.day.desc()).limit(1)

    # db_latest_menu = db.scalars(stmt).first() #first() takes the row out of SQLAlchemy's result object, or gives you None if there are no rows
    db_latest_menu = db.scalar(stmt) #singular

    #user's first login with no history shouldn't be a failure but instead None
    if not db_latest_menu:
        return None
    
    return db_latest_menu


#ownership dependency function
def get_owned_menu(menu_id: int, db: Session = Depends(get_db), user_id: UUID = Depends(get_current_user)) -> models.Menu:

    stmt = select(models.Menu).where(models.Menu.user_id==user_id, models.Menu.id==menu_id).limit(1)

    db_menu = db.scalar(stmt)

    if db_menu is None:
        print(f"404 menu {menu_id} not found for user {user_id}")
        raise HTTPException(status_code=404, detail="Menu not found")

    #returns SQLAlchemy object, which represents a database row
    return db_menu

    

@app.get("/api/menus/{menu_id}", response_model=schemas.SavedMenu)
def get_menu_by_id(db_menu: models.Menu = Depends(get_owned_menu)):
    
    return db_menu


@app.post("/api/menus/{menu_id}/explanation", response_model=schemas.ExplanationResponse)
def create_menu_explanation(response: Response, db: Session = Depends(get_db), db_menu: models.Menu = Depends(get_owned_menu)):

    # check against empty lists, which were created before the min_length check 
    if not db_menu.specials:
        raise HTTPException(status_code=500, detail='Cannot process an empty menu')

    # since we have status field now, we can check if status field is completed so a refresh after completion will instantly return menu
    if db_menu.status == models.MenuStatus.COMPLETED:
        return db_menu


    # handle in flight duplicate calls, where user either refreshes page or opens another tab which triggers the POST /explanation endpoint again during Claude response
    stmt = update(models.Menu).where(models.Menu.id == db_menu.id, models.Menu.status == models.MenuStatus.PENDING).values(status=models.MenuStatus.PROCESSING)
    result = db.execute(stmt) 
    db.commit()
    
    if result.rowcount == 1:  # type: ignore[attr-defined]

    
        try:
            #convert menu (database row) into a schemas.ConfirmedMenu
            #ConfigDict allows ConfirmedMenu pydantic model to read off attributes of an object 
            confirmed_menu = schemas.ConfirmedMenu.model_validate(db_menu)
            db.rollback() # returns connection to the pool instead of having the connection sit "idle in transaction"
            
            explained_specials_list = get_explanation_from_llm(confirmed_menu)


            #check if explained_specials_list.specials is same length of confirmed_menu.specials
            #also check if explained_specials_list.specials["position"] are in order from 0...n-1
            if len(confirmed_menu.specials) != len(explained_specials_list.specials):
                raise ValueError("confirmed_menu and explained_specials_list's specials list are not of same length")
        
            for i in range(len(explained_specials_list.specials)):
                if i != explained_specials_list.specials[i].position:
                    raise ValueError("explained_specials_list's position indexing is out of order")
        
        
            #pair each explanation with its models.Special row (zip(db_menu.specials, explanations)) and set the explanation fields on the row
            for special, explanation in zip(db_menu.specials, explained_specials_list.specials):
                special.possible_ingredients = explanation.possible_ingredients
                special.allergens = explanation.allergens
                special.dietary_restrictions = explanation.dietary_restrictions
                special.origin = explanation.origin
                special.description = explanation.description
                special.suggested_wine_pairing = explanation.suggested_wine_pairing
                special.pronunciation = explanation.pronunciation

            # at end of claude processing and setting explanations, we update the menu row to have status='COMPLETED'
            db_menu.status = models.MenuStatus.COMPLETED

            db.commit()
            db.refresh(db_menu)
        
            return db_menu

        except Exception as e:
            # LLMError is a subclass of Exception so except Execption already catches it
            db.rollback()
            print(e)
            db_menu.status = models.MenuStatus.FAILED
            error_message = f"Failed to process Menu"
            db_menu.error_message = error_message

            db.commit()
            return schemas.Failed(status="failed", error_message=error_message)

    else: 
        if db_menu.status == models.MenuStatus.PROCESSING:
            response.status_code = 202
            return schemas.Processing(status="processing")
        elif db_menu.status == models.MenuStatus.COMPLETED:
            return db_menu
        elif db_menu.status == models.MenuStatus.FAILED:
            return schemas.Failed(status="failed", error_message=db_menu.error_message or "Something went wrong...")
        else:
            raise HTTPException(status_code=500, detail=f"Unexpected status {db_menu.status} after a lost claim")

