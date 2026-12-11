from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import delete, func, or_, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user
from app.models import Conversation, LearningResource, Message, QuizResult, Recommendation, User
from app.routers.work import owned
from app.schemas.app import (ConversationOut, MessageOut, QuizOut, RecOut, RecUpdate, ResourceIn, ResourceOut)

router = APIRouter(tags=["library"])


@router.get("/conversations", response_model=list[ConversationOut])
def list_conversations(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    convs = db.scalars(select(Conversation).where(Conversation.user_id == user.id).order_by(Conversation.id.desc())).all()
    out = []
    for c in convs:
        n = db.scalar(select(func.count(Message.id)).where(Message.conversation_id == c.id)) or 0
        last = db.scalar(select(Message.content).where(Message.conversation_id == c.id).order_by(Message.id.desc()).limit(1)) or ""
        out.append(ConversationOut(id=c.id, title=c.title, created_at=c.created_at, message_count=n, last_message=last[:140]))
    return out


@router.get("/conversations/{cid}/messages", response_model=list[MessageOut])
def conversation_messages(cid: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    c = owned(db, Conversation, cid, user)
    return db.scalars(select(Message).where(Message.conversation_id == c.id).order_by(Message.id)).all()


@router.delete("/conversations/{cid}", status_code=204)
def delete_conversation(cid: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    c = owned(db, Conversation, cid, user)
    db.execute(delete(Message).where(Message.conversation_id == c.id))
    db.delete(c)
    db.commit()
    return Response(status_code=204)


@router.get("/recommendations", response_model=list[RecOut])
def list_recs(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.scalars(select(Recommendation).where(Recommendation.user_id == user.id).order_by(Recommendation.id.desc())).all()


@router.patch("/recommendations/{rid}", response_model=RecOut)
def update_rec(rid: int, data: RecUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    r = owned(db, Recommendation, rid, user)
    r.status = data.status
    db.commit()
    db.refresh(r)
    return r


@router.get("/learning", response_model=list[ResourceOut])
def list_resources(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    q = select(LearningResource).where(or_(LearningResource.user_id == user.id, LearningResource.user_id.is_(None)))
    return db.scalars(q.order_by(LearningResource.id.desc())).all()


@router.post("/learning", response_model=ResourceOut, status_code=201)
def add_resource(data: ResourceIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if data.url and not data.url.startswith(("http://", "https://")):
        raise HTTPException(422, "URL must start with http:// or https://")
    r = LearningResource(user_id=user.id, **data.model_dump())
    db.add(r)
    db.commit()
    db.refresh(r)
    return r


@router.delete("/learning/{rid}", status_code=204)
def delete_resource(rid: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db.delete(owned(db, LearningResource, rid, user))  # shared (user_id NULL) rows are never owned, so they 404
    db.commit()
    return Response(status_code=204)


@router.get("/quiz-results", response_model=list[QuizOut])
def quiz_results(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.scalars(select(QuizResult).where(QuizResult.user_id == user.id).order_by(QuizResult.id.desc())).all()
