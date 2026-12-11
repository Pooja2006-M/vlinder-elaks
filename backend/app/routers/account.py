from fastapi import APIRouter, Depends, Response
from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user
from app.models import Notification, User, UserMemory, UserPreference
from app.routers.work import owned
from app.schemas.app import MemoryIn, MemoryOut, MemoryUpdate, NotificationOut, PrefOut, PrefUpdate, ProfileOut, ProfileUpdate

router = APIRouter(tags=["account"])


def _prefs(db: Session, user: User) -> UserPreference:
    if not user.preferences:
        user.preferences = UserPreference()
        db.commit()
    return user.preferences


@router.get("/profile", response_model=ProfileOut)
def get_profile(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return {"user": user, "preferences": _prefs(db, user)}


@router.put("/profile", response_model=ProfileOut)
def update_profile(data: ProfileUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if data.full_name:
        user.full_name = data.full_name.strip()
    prefs = _prefs(db, user)
    if data.preferences:
        for k, v in data.preferences.model_dump(exclude_unset=True).items():
            if v is not None:
                setattr(prefs, k, v)
    db.commit()
    db.refresh(user)
    return {"user": user, "preferences": prefs}


@router.get("/preferences", response_model=PrefOut)
def get_preferences(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return _prefs(db, user)


@router.put("/preferences", response_model=PrefOut)
def update_preferences(data: PrefUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    prefs = _prefs(db, user)
    for k, v in data.model_dump(exclude_unset=True).items():
        if v is not None:
            setattr(prefs, k, v.strip() if isinstance(v, str) else v)
    db.commit()
    db.refresh(prefs)
    return prefs


@router.get("/notifications", response_model=list[NotificationOut])
def list_notifications(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.scalars(select(Notification).where(Notification.user_id == user.id).order_by(Notification.id.desc()).limit(100)).all()


@router.get("/notifications/unread-count")
def unread_count(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    n = db.scalar(select(func.count(Notification.id)).where(Notification.user_id == user.id, Notification.is_read.is_(False)))
    return {"count": n or 0}


@router.post("/notifications/read-all", status_code=204)
def read_all(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db.execute(update(Notification).where(Notification.user_id == user.id).values(is_read=True))
    db.commit()
    return Response(status_code=204)


@router.post("/notifications/{nid}/read", response_model=NotificationOut)
def read_one(nid: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    n = owned(db, Notification, nid, user)
    n.is_read = True
    db.commit()
    db.refresh(n)
    return n


@router.delete("/notifications/{nid}", status_code=204)
def delete_notification(nid: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db.delete(owned(db, Notification, nid, user))
    db.commit()
    return Response(status_code=204)


@router.get("/memory", response_model=list[MemoryOut])
def list_memory(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.scalars(select(UserMemory).where(UserMemory.user_id == user.id).order_by(UserMemory.id.desc())).all()


@router.post("/memory", response_model=MemoryOut, status_code=201)
def add_memory(data: MemoryIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    m = UserMemory(user_id=user.id, approved=True, **data.model_dump())  # typed in by the user, so already approved
    db.add(m)
    db.commit()
    db.refresh(m)
    return m


@router.patch("/memory/{mid}", response_model=MemoryOut)
def set_memory_approval(mid: int, data: MemoryUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    m = owned(db, UserMemory, mid, user)
    m.approved = data.approved
    db.commit()
    db.refresh(m)
    return m


@router.delete("/memory/{mid}", status_code=204)
def delete_memory(mid: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db.delete(owned(db, UserMemory, mid, user))
    db.commit()
    return Response(status_code=204)
