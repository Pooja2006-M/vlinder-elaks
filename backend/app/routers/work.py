from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import case, delete, func, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user
from app.models import Goal, Notification, Task, User, UserSkill
from app.schemas.app import GoalIn, GoalOut, GoalUpdate, SkillIn, SkillOut, SkillUpdate, TaskIn, TaskOut, TaskUpdate

router = APIRouter(tags=["goals & tasks"])


def owned(db: Session, model, obj_id: int, user: User):
    obj = db.get(model, obj_id)
    if not obj or obj.user_id != user.id:
        raise HTTPException(404, "Not found")
    return obj


def _goal_out(db: Session, g: Goal) -> GoalOut:
    total, done = db.execute(
        select(func.count(Task.id), func.coalesce(func.sum(case((Task.status == "done", 1), else_=0)), 0)).where(Task.goal_id == g.id)
    ).one()
    out = GoalOut.model_validate(g)
    out.total_tasks, out.done_tasks = int(total), int(done)
    return out


@router.get("/goals", response_model=list[GoalOut])
def list_goals(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    goals = db.scalars(select(Goal).where(Goal.user_id == user.id).order_by(Goal.id.desc())).all()
    rows = db.execute(
        select(Task.goal_id, func.count(Task.id), func.coalesce(func.sum(case((Task.status == "done", 1), else_=0)), 0))
        .where(Task.user_id == user.id, Task.goal_id.isnot(None)).group_by(Task.goal_id)
    ).all()
    counts = {gid: (int(t), int(d)) for gid, t, d in rows}
    out = []
    for g in goals:
        o = GoalOut.model_validate(g)
        o.total_tasks, o.done_tasks = counts.get(g.id, (0, 0))
        out.append(o)
    return out


@router.post("/goals", response_model=GoalOut, status_code=201)
def create_goal(data: GoalIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    g = Goal(user_id=user.id, **data.model_dump())
    db.add(g)
    db.commit()
    db.refresh(g)
    return _goal_out(db, g)


@router.patch("/goals/{goal_id}", response_model=GoalOut)
def update_goal(goal_id: int, data: GoalUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    g = owned(db, Goal, goal_id, user)
    was = g.status
    for k, v in data.model_dump(exclude_unset=True).items():
        if k in ("title", "status") and v is None:
            continue
        setattr(g, k, v)
    if was != "completed" and g.status == "completed":
        db.add(Notification(user_id=user.id, title="Goal completed", body=f"You completed “{g.title}”. Nice work.", type="achievement"))
    db.commit()
    db.refresh(g)
    return _goal_out(db, g)


@router.delete("/goals/{goal_id}", status_code=204)
def delete_goal(goal_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    g = owned(db, Goal, goal_id, user)
    db.execute(delete(Task).where(Task.goal_id == g.id))
    db.delete(g)
    db.commit()
    return Response(status_code=204)


def _check_goal(db: Session, goal_id: int | None, user: User):
    if goal_id is not None:
        owned(db, Goal, goal_id, user)


@router.get("/tasks", response_model=list[TaskOut])
def list_tasks(status: str | None = None, goal_id: int | None = None, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    q = select(Task).where(Task.user_id == user.id)
    if status:
        q = q.where(Task.status == status)
    if goal_id:
        q = q.where(Task.goal_id == goal_id)
    return db.scalars(q.order_by(Task.status == "done", Task.priority, Task.due_at.is_(None), Task.due_at, Task.id.desc())).all()


@router.post("/tasks", response_model=TaskOut, status_code=201)
def create_task(data: TaskIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _check_goal(db, data.goal_id, user)
    t = Task(user_id=user.id, **data.model_dump())
    db.add(t)
    db.commit()
    db.refresh(t)
    return t


@router.patch("/tasks/{task_id}", response_model=TaskOut)
def update_task(task_id: int, data: TaskUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    t = owned(db, Task, task_id, user)
    fields = data.model_dump(exclude_unset=True)
    _check_goal(db, fields.get("goal_id"), user)
    for k, v in fields.items():
        if k in ("title", "status", "priority") and v is None:
            continue
        setattr(t, k, v)
    if "status" in fields and fields["status"]:
        t.completed_at = datetime.now(timezone.utc) if t.status == "done" else None
    db.commit()
    db.refresh(t)
    return t


@router.delete("/tasks/{task_id}", status_code=204)
def delete_task(task_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db.delete(owned(db, Task, task_id, user))
    db.commit()
    return Response(status_code=204)


@router.get("/skills", response_model=list[SkillOut])
def list_skills(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.scalars(select(UserSkill).where(UserSkill.user_id == user.id).order_by(UserSkill.id)).all()


def _dup_skill(db: Session, user: User, name: str, exclude_id: int | None = None):
    q = select(UserSkill.id).where(UserSkill.user_id == user.id, func.lower(UserSkill.name) == name.lower())
    if exclude_id:
        q = q.where(UserSkill.id != exclude_id)
    if db.scalar(q):
        raise HTTPException(409, "You already have this skill")


@router.post("/skills", response_model=SkillOut, status_code=201)
def add_skill(data: SkillIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _dup_skill(db, user, data.name)
    s = UserSkill(user_id=user.id, **data.model_dump())
    db.add(s)
    db.commit()
    db.refresh(s)
    return s


@router.patch("/skills/{skill_id}", response_model=SkillOut)
def update_skill(skill_id: int, data: SkillUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    s = owned(db, UserSkill, skill_id, user)
    if data.name:
        _dup_skill(db, user, data.name, exclude_id=s.id)
        s.name = data.name
    if data.level:
        s.level = data.level
    db.commit()
    db.refresh(s)
    return s


@router.delete("/skills/{skill_id}", status_code=204)
def delete_skill(skill_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db.delete(owned(db, UserSkill, skill_id, user))
    db.commit()
    return Response(status_code=204)
