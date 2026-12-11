from datetime import date, datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

from app.schemas.auth import UserOut


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ---- goals / tasks
class GoalIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = Field("", max_length=5000)
    category: str = Field("general", max_length=50)
    target_date: date | None = None


class GoalUpdate(BaseModel):
    title: str | None = Field(None, min_length=1, max_length=200)
    description: str | None = Field(None, max_length=5000)
    category: str | None = Field(None, max_length=50)
    status: Literal["active", "completed", "paused"] | None = None
    target_date: date | None = None


class GoalOut(ORM):
    id: int
    title: str
    description: str
    category: str
    status: str
    target_date: date | None
    created_at: datetime
    total_tasks: int = 0
    done_tasks: int = 0


class TaskIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = Field("", max_length=5000)
    stage: str = Field("", max_length=100)
    goal_id: int | None = None
    priority: int = Field(2, ge=1, le=3)
    due_at: datetime | None = None


class TaskUpdate(BaseModel):
    title: str | None = Field(None, min_length=1, max_length=200)
    description: str | None = Field(None, max_length=5000)
    stage: str | None = Field(None, max_length=100)
    goal_id: int | None = None
    priority: int | None = Field(None, ge=1, le=3)
    status: Literal["todo", "in_progress", "done"] | None = None
    due_at: datetime | None = None


class TaskOut(ORM):
    id: int
    goal_id: int | None
    title: str
    description: str
    stage: str
    priority: int
    status: str
    due_at: datetime | None
    completed_at: datetime | None
    created_at: datetime


# ---- profile
class PrefUpdate(BaseModel):
    occupation: Literal["student", "professional", "job_seeker", "entrepreneur", "general"] | None = None
    assistant_name: str | None = Field(None, min_length=1, max_length=60)
    tone: Literal["friendly", "formal", "concise"] | None = None
    explanation_level: Literal["beginner", "intermediate", "advanced"] | None = None
    experience_level: Literal["beginner", "intermediate", "advanced"] | None = None
    learning_style: Literal["visual", "reading", "hands_on", "auditory", "mixed"] | None = None
    theme: Literal["light", "dark", "system"] | None = None
    timezone: str | None = Field(None, max_length=60)
    interests: str | None = Field(None, max_length=2000)
    onboarding_done: bool | None = None


class PrefOut(ORM):
    occupation: str
    assistant_name: str
    tone: str
    explanation_level: str
    experience_level: str
    learning_style: str
    theme: str
    timezone: str
    interests: str
    onboarding_done: bool


class ProfileUpdate(BaseModel):
    full_name: str | None = Field(None, min_length=2, max_length=120)
    preferences: PrefUpdate | None = None


class ProfileOut(BaseModel):
    user: UserOut
    preferences: PrefOut


SkillName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]


class SkillIn(BaseModel):
    name: SkillName
    level: int = Field(1, ge=1, le=5)


class SkillUpdate(BaseModel):
    name: SkillName | None = None
    level: int | None = Field(None, ge=1, le=5)


class SkillOut(ORM):
    id: int
    name: str
    level: int


# ---- notifications / memory
class NotificationOut(ORM):
    id: int
    title: str
    body: str
    type: str
    is_read: bool
    created_at: datetime


class MemoryIn(BaseModel):
    content: str = Field(min_length=1, max_length=2000)
    category: str = Field("general", max_length=50)


class MemoryUpdate(BaseModel):
    approved: bool


class MemoryOut(ORM):
    id: int
    content: str
    category: str
    approved: bool
    created_at: datetime


# ---- library
class MessageOut(ORM):
    id: int
    role: str
    content: str
    created_at: datetime


class ConversationOut(BaseModel):
    id: int
    title: str
    created_at: datetime
    message_count: int
    last_message: str


class RecOut(ORM):
    id: int
    title: str
    body: str
    kind: str
    status: str
    created_at: datetime


class RecUpdate(BaseModel):
    status: Literal["new", "accepted", "dismissed"]


class ResourceIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    url: str = Field("", max_length=500)
    topic: str = Field("", max_length=100)
    level: Literal["beginner", "intermediate", "advanced"] = "beginner"
    kind: str = Field("article", max_length=30)


class ResourceOut(ORM):
    id: int
    user_id: int | None
    title: str
    url: str
    topic: str
    level: str
    kind: str


class QuizOut(ORM):
    id: int
    topic: str
    score: int
    total: int
    created_at: datetime
