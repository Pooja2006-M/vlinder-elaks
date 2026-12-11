import os
os.environ.setdefault("DATABASE_URL", "sqlite:///./test.db")
from fastapi.testclient import TestClient
from app.core.security import create_token
from app.main import app

c = TestClient(app)
H = lambda t: {"Authorization": f"Bearer {t}"}


def test_full_auth_flow():
    r = c.post("/api/auth/register", json={"full_name": "Asha K", "email": "Asha@Test.com", "password": "secret123"})
    assert r.status_code == 201, r.text
    tok = r.json()["access_token"]
    assert c.post("/api/auth/register", json={"full_name": "Asha K", "email": "asha@test.com", "password": "secret123"}).status_code == 409
    assert c.get("/api/auth/me").status_code == 401
    assert c.get("/api/auth/me", headers=H("garbage")).status_code == 401
    assert c.get("/api/auth/me", headers=H(tok)).json()["email"] == "asha@test.com"
    assert c.post("/api/auth/login", json={"email": "asha@test.com", "password": "wrongpass"}).status_code == 401
    assert c.post("/api/auth/login", json={"email": "asha@test.com", "password": "secret123"}).status_code == 200
    assert c.post("/api/auth/register", json={"full_name": "X", "email": "bad", "password": "1"}).status_code == 422
    # reset token must not work as an access token, and reset works once
    from app.database import SessionLocal
    from app.models import User
    with SessionLocal() as db:
        u = db.query(User).filter_by(email="asha@test.com").one()
        rt = create_token(u.id, 30, purpose="reset", pwd=u.hashed_password[-12:])
    assert c.get("/api/auth/me", headers=H(rt)).status_code == 401
    assert c.post("/api/auth/reset-password", json={"token": rt, "new_password": "newpass123"}).status_code == 200
    assert c.post("/api/auth/reset-password", json={"token": rt, "new_password": "again12345"}).status_code == 400
    assert c.post("/api/auth/login", json={"email": "asha@test.com", "password": "newpass123"}).status_code == 200
