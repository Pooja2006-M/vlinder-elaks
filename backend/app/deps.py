from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError
from sqlalchemy.orm import Session

from app.core.security import decode_token
from app.database import get_db
from app.models import User

bearer = HTTPBearer(auto_error=False)


def get_current_user(creds: HTTPAuthorizationCredentials | None = Depends(bearer), db: Session = Depends(get_db)) -> User:
    err = HTTPException(status.HTTP_401_UNAUTHORIZED, "Not authenticated", headers={"WWW-Authenticate": "Bearer"})
    if not creds:
        raise err
    try:
        payload = decode_token(creds.credentials)
        if payload.get("purpose") != "access":
            raise err
        user = db.get(User, int(payload["sub"]))
    except (JWTError, KeyError, ValueError):
        raise err
    if not user or not user.is_active:
        raise err
    return user
