import os
os.environ.setdefault("DATABASE_URL", "sqlite:///./test.db")
from fastapi.testclient import TestClient
from app.main import app

c = TestClient(app)


def signup(email):
    r = c.post("/api/auth/register", json={"full_name": "User " + email[:1], "email": email, "password": "secret123"})
    assert r.status_code == 201, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_dashboard_crud_and_isolation():
    a, b = signup("p3a@test.com"), signup("p3b@test.com")
    s = c.get("/api/dashboard/summary", headers=a).json()
    assert s["totals"]["tasks"] == 0 and s["totals"]["overall_progress"] == 0 and len(s["weekly_activity"]) == 7

    g = c.post("/api/goals", json={"title": "Learn SQL", "target_date": "2026-12-31"}, headers=a).json()
    t1 = c.post("/api/tasks", json={"title": "Basics", "goal_id": g["id"], "due_at": "2026-12-20T12:00:00Z"}, headers=a).json()
    t2 = c.post("/api/tasks", json={"title": "Joins", "goal_id": g["id"], "priority": 1}, headers=a).json()
    done = c.patch(f"/api/tasks/{t1['id']}", json={"status": "done"}, headers=a).json()
    assert done["completed_at"]

    s = c.get("/api/dashboard/summary", headers=a).json()
    assert s["totals"] == {"goals": 1, "active_goals": 1, "tasks": 2, "completed_tasks": 1, "pending_tasks": 1, "overall_progress": 50}
    assert sum(d["completed"] for d in s["weekly_activity"]) == 1
    assert s["goal_progress"][0]["percent"] == 50
    assert s["next_tasks"][0]["title"] == "Joins"
    assert any(d["type"] == "goal" for d in s["upcoming_deadlines"])
    assert s["recent_activities"]

    # data isolation
    assert c.get("/api/goals", headers=b).json() == []
    assert c.patch(f"/api/tasks/{t2['id']}", json={"status": "done"}, headers=b).status_code == 404
    assert c.delete(f"/api/goals/{g['id']}", headers=b).status_code == 404
    assert c.post("/api/tasks", json={"title": "x", "goal_id": g["id"]}, headers=b).status_code == 404
    assert c.get("/api/dashboard/summary", headers=b).json()["totals"]["tasks"] == 0

    # goal completion notification, then delete cascades tasks
    c.patch(f"/api/goals/{g['id']}", json={"status": "completed"}, headers=a)
    titles = [n["title"] for n in c.get("/api/notifications", headers=a).json()]
    assert "Goal completed" in titles and "Welcome to Sidekick" in titles
    assert c.delete(f"/api/goals/{g['id']}", headers=a).status_code == 204
    assert c.get("/api/tasks", headers=a).json() == []


def test_profile_notifications_memory_library():
    h = signup("p3c@test.com")
    assert c.get("/api/auth/me", headers=h).json()["onboarding_done"] is False
    p = c.put("/api/profile", json={"full_name": "Chitra R", "preferences": {"tone": "concise", "theme": "dark", "onboarding_done": True}}, headers=h).json()
    assert p["user"]["full_name"] == "Chitra R" and p["preferences"]["tone"] == "concise"
    assert c.get("/api/auth/me", headers=h).json()["onboarding_done"] is True
    assert c.put("/api/profile", json={"preferences": {"tone": "rude"}}, headers=h).status_code == 422

    assert c.get("/api/notifications/unread-count", headers=h).json()["count"] == 1
    c.post("/api/notifications/read-all", headers=h)
    assert c.get("/api/notifications/unread-count", headers=h).json()["count"] == 0

    m = c.post("/api/memory", json={"content": "Prefers evening study"}, headers=h).json()
    assert c.patch(f"/api/memory/{m['id']}", json={"approved": False}, headers=h).json()["approved"] is False
    assert c.delete(f"/api/memory/{m['id']}", headers=h).status_code == 204

    r = c.post("/api/learning", json={"title": "SQL tutorial", "url": "https://example.com"}, headers=h)
    assert r.status_code == 201
    assert c.post("/api/learning", json={"title": "bad", "url": "javascript:x"}, headers=h).status_code == 422
    sk = c.post("/api/skills", json={"name": "Python", "level": 3}, headers=h).json()
    assert c.delete(f"/api/skills/{sk['id']}", headers=h).status_code == 204
    for url in ("/api/conversations", "/api/recommendations", "/api/quiz-results"):
        assert c.get(url, headers=h).json() == []
    assert c.get("/api/goals").status_code == 401
