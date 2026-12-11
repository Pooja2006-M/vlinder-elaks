from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401  (registers tables)
from app.core.config import settings
from app.database import Base, engine, ensure_columns
from app.routers import account, auth, dashboard, health, library, work

# Phase 1: create tables directly. Phase 2+ switches to Alembic migrations.
Base.metadata.create_all(bind=engine)
ensure_columns()  # adds new columns (Phase 4) to tables created by earlier phases

app = FastAPI(title="SIDEKICK API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(health.router, prefix="/api")
app.include_router(auth.router, prefix="/api")
for r in (dashboard.router, work.router, account.router, library.router):
    app.include_router(r, prefix="/api")
