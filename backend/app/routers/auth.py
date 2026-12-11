import logging

from fastapi import APIRouter, Depends, HTTPException, status
from jose import JWTError
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import create_token, decode_token, hash_password, verify_password
from app.database import get_db
from app.deps import get_current_user
from app.models import Notification, User, UserPreference
from app.schemas.auth import ForgotIn, LoginIn, RegisterIn, ResetIn, TokenOut, UserOut

router = APIRouter(prefix="/auth", tags=["auth"])
log = logging.getLogger("uvicorn.error")


def _token_out(user: User) -> TokenOut:
    return TokenOut(access_token=create_token(user.id, settings.ACCESS_TOKEN_EXPIRE_MINUTES), user=user)


@router.post("/register", response_model=TokenOut, status_code=201)
def register(data: RegisterIn, db: Session = Depends(get_db)):
    email = data.email.lower()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status.HTTP_409_CONFLICT, "An account with this email already exists")
    user = User(email=email, full_name=data.full_name.strip(), hashed_password=hash_password(data.password))
    user.preferences = UserPreference()
    db.add(user)
    db.commit()
    db.add(Notification(user_id=user.id, title="Welcome to Sidekick", body="Create your first goal to get started.", type="info"))
    db.commit()
    db.refresh(user)
    return _token_out(user)


@router.post("/login", response_model=TokenOut)
def login(data: LoginIn, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == data.email.lower()))
    if not user or not verify_password(data.password, user.hashed_password) or not user.is_active:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect email or password")
    return _token_out(user)


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user


@router.post("/forgot-password")
def forgot_password(data: ForgotIn, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == data.email.lower()))
    if user:
        # "pwd" ties the token to the current password hash, so it works only once.
        token = create_token(user.id, 30, purpose="reset", pwd=user.hashed_password[-12:])
        link = f"{settings.FRONTEND_URL}/reset-password?token={token}"
        # No email provider is configured yet: the link is printed in the server console (dev only).
        log.warning("PASSWORD RESET LINK for %s: %s", user.email, link)
    return {"message": "If that email is registered, a reset link has been sent."}


@router.post("/reset-password")
def reset_password(data: ResetIn, db: Session = Depends(get_db)):
    bad = HTTPException(status.HTTP_400_BAD_REQUEST, "This reset link is invalid or has expired")
    try:
        p = decode_token(data.token)
        if p.get("purpose") != "reset":
            raise bad
        user = db.get(User, int(p["sub"]))
    except (JWTError, KeyError, ValueError):
        raise bad
    if not user or user.hashed_password[-12:] != p.get("pwd"):
        raise bad
    user.hashed_password = hash_password(data.new_password)
    db.commit()
    return {"message": "Password updated. You can now sign in."}
