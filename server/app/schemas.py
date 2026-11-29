from pydantic import BaseModel # for Pydantic to validate fields and structure
from typing import List, Literal, Annotated
from datetime import date
from pydantic import ConfigDict, Field

#pydantic models aka contracts or schemas

# fields every special has: sentence, price. "Base" is FastAPI's convention for shared fields
class SpecialBase(BaseModel):
    sentence: str
    price: str | None = None
    model_config = ConfigDict(from_attributes=True)

# what claude read from the photo
class ExtractedMenu(BaseModel):
    specials: List[SpecialBase]
    day: date
    concerns: str | None = None
    is_special: bool

# input for claude llm
class ConfirmedMenu(BaseModel):
    specials: List[SpecialBase] = Field(min_length=1) #rejects "specials": [] therefore list needs at least 1 item
    day: date

    #model_config is a setting that Pydantic reads from classes that inherit from Basemodel
    model_config = ConfigDict(from_attributes=True)

# menu loaded from the database: the GET response
class SavedMenu(ConfirmedMenu):
    id: int
    status: Literal["pending", "processing", "completed", "failed"]
    error_message: str | None

# claudes explanation of one special
class SpecialExplanation(BaseModel):
    # sentence: str             # Claude will rewrite sentence & price if passed this model to output schema
    # price: str | None = None  # therefore, create two separate pydantic models
    position: int # to save the positioning and easily match (keeping specials in order)
    possible_ingredients: List[str]
    dietary_restrictions: List[str] = Field(default_factory=list)
    allergens: List[str]
    suggested_wine_pairing: List[str] = Field(default_factory=list)
    description: str
    origin: str | None = None
    pronunciation: str

#output_format for claude llm, aka claude's structured output for the whole menu
class MenuExplanation(BaseModel):
    specials: List[SpecialExplanation]

class ExplainedSpecial(SpecialExplanation):
    sentence: str
    price: str | None = None

#final output we need
class ExplainedMenu(BaseModel):
    specials: List[ExplainedSpecial]
    day: date
    status: Literal["completed"]

class Processing(BaseModel):
    status: Literal["processing"]

class Failed(BaseModel):
    status: Literal["failed"]
    error_message: str


ExplanationResponse = Annotated[ExplainedMenu | Processing | Failed, Field(discriminator="status")]