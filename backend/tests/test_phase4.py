import os
os.environ.setdefault("DATABASE_URL", "sqlite:///./test.db")
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, inspect, text
from app.database import ensure_columns
from app.main import app

c = TestClient(app)


def signup(email):
    r = c.post("/api/auth/register", json={"full_name": "Person " + email[:2], "email": email, "password": "secret123"})
    assert r.status_code == 201, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_onboarding_and_preferences_are_per_user():
    a, b = signup("p4a@test.com"), signup("p4b@test.com")
    default = c.get("/api/preferences", headers=a).json()
    assert default["experience_level"] == "beginner" and default["learning_style"] == "mixed" and default["onboarding_done"] is False

    # onboarding as A (the same call the Onboarding page makes)
    r = c.put("/api/profile", headers=a, json={"preferences": {"occupation": "student", "experience_level": "advanced", "explanation_level": "advanced",
            "learning_style": "hands_on", "interests": "  data, design  ", "onboarding_done": True}})
    assert r.status_code == 200
    pa = c.get("/api/preferences", headers=a).json()
    assert (pa["occupation"], pa["experience_level"], pa["learning_style"], pa["onboarding_done"]) == ("student", "advanced", "hands_on", True)

    # B is untouched
    pb = c.get("/api/preferences", headers=b).json()
    assert (pb["occupation"], pb["experience_level"], pb["learning_style"], pb["interests"], pb["onboarding_done"]) == ("general", "beginner", "mixed", "", False)
    assert c.get("/api/auth/me", headers=b).json()["onboarding_done"] is False

    # update via /preferences, partial update keeps the rest
    p = c.put("/api/preferences", headers=b, json={"learning_style": "visual", "interests": "  music "}).json()
    assert p["learning_style"] == "visual" and p["interests"] == "music" and p["tone"] == "friendly"
    assert c.get("/api/preferences", headers=a).json()["learning_style"] == "hands_on"

    # validation
    for bad in ({"learning_style": "telepathy"}, {"experience_level": "god"}, {"tone": "rude"}, {"assistant_name": ""}):
        assert c.put("/api/preferences", headers=a, json=bad).status_code == 422
    assert c.get("/api/preferences").status_code == 401
    assert c.put("/api/preferences", json={"tone": "formal"}).status_code == 401


def test_skills_crud_and_isolation():
    a, b = signup("p4c@test.com"), signup("p4d@test.com")
    s = c.post("/api/skills", headers=a, json={"name": "  Python ", "level": 2}).json()
    assert s["name"] == "Python"
    assert c.post("/api/skills", headers=a, json={"name": "python"}).status_code == 409
    assert c.post("/api/skills", headers=b, json={"name": "Python", "level": 4}).status_code == 201  # same name is fine for another user
    assert c.post("/api/skills", headers=a, json={"name": "   "}).status_code == 422
    assert c.post("/api/skills", headers=a, json={"name": "SQL", "level": 9}).status_code == 422

    u = c.patch(f"/api/skills/{s['id']}", headers=a, json={"level": 5}).json()
    assert u["level"] == 5 and u["name"] == "Python"
    sql = c.post("/api/skills", headers=a, json={"name": "SQL"}).json()
    assert c.patch(f"/api/skills/{sql['id']}", headers=a, json={"name": "PYTHON"}).status_code == 409
    assert c.patch(f"/api/skills/{sql['id']}", headers=a, json={"name": "SQL Server", "level": 3}).json()["name"] == "SQL Server"

    # isolation
    assert {x["name"] for x in c.get("/api/skills", headers=a).json()} == {"Python", "SQL Server"}
    assert [x["level"] for x in c.get("/api/skills", headers=b).json()] == [4]
    assert c.patch(f"/api/skills/{s['id']}", headers=b, json={"level": 1}).status_code == 404
    assert c.delete(f"/api/skills/{s['id']}", headers=b).status_code == 404
    assert c.get("/api/skills", headers=a).json()[0]["level"] in (5, 1) and len(c.get("/api/skills", headers=a).json()) == 2
    assert c.delete(f"/api/skills/{s['id']}", headers=a).status_code == 204
    assert c.delete(f"/api/skills/{s['id']}", headers=a).status_code == 404
    assert c.get("/api/skills").status_code == 401


def test_ensure_columns_upgrades_phase3_table():
    eng = create_engine("sqlite://")
    with eng.begin() as conn:  # a Phase 3 user_preferences table, without the new columns
        conn.execute(text("CREATE TABLE user_preferences (id INTEGER PRIMARY KEY, user_id INTEGER, occupation VARCHAR(30), assistant_name VARCHAR(60), "
                          "tone VARCHAR(30), explanation_level VARCHAR(20), theme VARCHAR(10), timezone VARCHAR(60), interests TEXT, onboarding_done BOOLEAN)"))
        conn.execute(text("INSERT INTO user_preferences (id, user_id, occupation) VALUES (1, 1, 'student')"))
    added = ensure_columns(eng)
    assert sorted(added) == ["user_preferences.experience_level", "user_preferences.learning_style"]
    assert ensure_columns(eng) == []  # idempotent
    with eng.connect() as conn:
        row = conn.execute(text("SELECT occupation, experience_level, learning_style FROM user_preferences")).one()
    assert tuple(row) == ("student", "beginner", "mixed")  # existing rows get defaults
