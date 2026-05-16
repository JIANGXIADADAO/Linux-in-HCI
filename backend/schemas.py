from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class ProjectInput(BaseModel):
    github_url: str


class ProjectInfo(BaseModel):
    id: int
    github_url: str
    name: Optional[str] = None
    readme: Optional[str] = None
    directory_structure: Optional[str] = None
    tech_stack: Optional[str] = None
    features: Optional[str] = None
    created_at: datetime


class FlowInfo(BaseModel):
    id: int
    project_id: int
    content: Optional[str] = None


class LessonInfo(BaseModel):
    id: int
    project_id: int
    flow_step: int
    title: str
    goal: Optional[str] = None
    missing_block: Optional[str] = None
    position_in_flow: Optional[str] = None
    key_code: Optional[str] = None
    hands_on: Optional[str] = None
    achievement: Optional[str] = None


class LinuxSummaryInfo(BaseModel):
    id: int
    project_id: int
    content: Optional[str] = None


class ProgressInfo(BaseModel):
    project_id: int
    lesson_id: int
    completed: int


class ProjectProgress(BaseModel):
    project_id: int
    project_name: str
    completed_lessons: int
    total_lessons: int
    progress_pct: float


class ChatRequest(BaseModel):
    lesson_id: int
    messages: list[dict]  # [{role, content}]


class ChatResponse(BaseModel):
    reply: str
