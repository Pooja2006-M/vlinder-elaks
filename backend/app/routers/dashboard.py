from collections import Counter
from datetime import datetime, time, timedelta, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user
from app.models import Goal, Recommendation, Task, User

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/summary")
def summary(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    uid = user.id
    goals = db.scalars(select(Goal).where(Goal.user_id == uid).order_by(Goal.id.desc())).all()
    tasks = db.scalars(select(Task).where(Task.user_id == uid)).all()

    by_status = Counter(t.status for t in tasks)
    done, total = by_status["done"], len(tasks)

    today = datetime.now(timezone.utc).date()
    days = [today - timedelta(days=i) for i in range(6, -1, -1)]
    per_day = Counter(t.completed_at.date() for t in tasks if t.completed_at)
    weekly = [{"day": d.strftime("%a"), "date": d.isoformat(), "completed": per_day.get(d, 0)} for d in days]

    per_goal = {}
    for t in tasks:
        if t.goal_id:
            a = per_goal.setdefault(t.goal_id, [0, 0])
            a[0] += 1
            a[1] += t.status == "done"
    goal_progress = [
        {"id": g.id, "title": g.title, "status": g.status, "total": per_goal.get(g.id, [0, 0])[0],
         "done": per_goal.get(g.id, [0, 0])[1],
         "percent": round(100 * per_goal[g.id][1] / per_goal[g.id][0]) if g.id in per_goal else 0}
        for g in goals if g.status != "paused"
    ][:8]

    acts = [{"type": "task_done", "text": f"Completed “{t.title}”", "at": t.completed_at} for t in tasks if t.completed_at]
    acts += [{"type": "task_created", "text": f"Added task “{t.title}”", "at": t.created_at} for t in tasks]
    acts += [{"type": "goal_created", "text": f"Created goal “{g.title}”", "at": g.created_at} for g in goals]
    acts.sort(key=lambda a: str(a["at"]), reverse=True)
    recent = [{**a, "at": a["at"].isoformat()} for a in acts[:8]]

    deadlines = [{"type": "task", "id": t.id, "title": t.title, "due": t.due_at.date().isoformat()}
                 for t in tasks if t.due_at and t.status != "done"]
    deadlines += [{"type": "goal", "id": g.id, "title": g.title, "due": g.target_date.isoformat()}
                  for g in goals if g.target_date and g.status == "active"]
    deadlines.sort(key=lambda d: d["due"])

    pending = [t for t in tasks if t.status != "done"]
    pending.sort(key=lambda t: (t.priority, t.due_at is None, str(t.due_at)))
    recs = db.scalars(select(Recommendation).where(Recommendation.user_id == uid, Recommendation.status == "new")
                      .order_by(Recommendation.id.desc()).limit(4)).all()

    return {
        "totals": {
            "goals": len(goals), "active_goals": sum(g.status == "active" for g in goals),
            "tasks": total, "completed_tasks": done, "pending_tasks": total - done,
            "overall_progress": round(100 * done / total) if total else 0,
        },
        "status_breakdown": {"todo": by_status["todo"], "in_progress": by_status["in_progress"], "done": done},
        "weekly_activity": weekly,
        "goal_progress": goal_progress,
        "recent_activities": recent,
        "upcoming_deadlines": deadlines[:6],
        "recommendations": [{"id": r.id, "title": r.title, "body": r.body} for r in recs],
        "next_tasks": [{"id": t.id, "title": t.title, "priority": t.priority} for t in pending[:4]],
    }
