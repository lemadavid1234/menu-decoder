import jwt
from jwt import PyJWKClient
import uuid

from app.config import SUPABASE_URL

from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

SUPABASE_ISSUER = f"{SUPABASE_URL}/auth/v1"
jwks_client = PyJWKClient(f"{SUPABASE_URL}/auth/v1/.well-known/jwks.json")

#Confirms header exists and strips 'Bearer ' and hands over the token, if header is missing return None
#also adds an Authorize button to Swagger
bearer = HTTPBearer(auto_error=False) 

def get_current_user(credentials: HTTPAuthorizationCredentials | None = Depends(bearer)) -> uuid.UUID:

    if credentials is None:
        print("401 missing bearer token")
        raise HTTPException(status_code=401, detail="Missing or Invalid Token")

    token = credentials.credentials

    try:
        signing_key = jwks_client.get_signing_key_from_jwt(token) #reads the token header's kid (key id) and returns the matching public key from the cached JWKS
        claims = jwt.decode(
            token, 
            signing_key.key,
            algorithms=["ES256"],
            audience="authenticated",
            issuer=SUPABASE_ISSUER,
            options={"require": ["exp", "sub"]}
        )
        user_id = uuid.UUID(claims["sub"])

        return user_id
    
    except ValueError as e:
        print(f"401 sub is not a UUID: {e}")
        raise HTTPException(status_code=401, detail="Missing or Invalid Token")
    except jwt.PyJWKClientConnectionError as e:
        print(f"503 service unavailable: {e}")
        raise HTTPException(status_code=503, detail="auth provider unreachable")
    except jwt.PyJWTError as e:
        print(f"401 invalid token: {e}")
        raise HTTPException(status_code=401, detail="Missing or Invalid Token")

