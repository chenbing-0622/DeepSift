from datetime import datetime, timezone
from enum import StrEnum
from typing import Literal

from pydantic import BaseModel, Field


class ResearchDepth(StrEnum):
    QUICK = "quick"
    STANDARD = "standard"
    DEEP = "deep"


class TaskStatus(StrEnum):
    QUEUED = "queued"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"


class ResearchRequest(BaseModel):
    query: str = Field(min_length=3, max_length=1000)
    depth: ResearchDepth = ResearchDepth.STANDARD


class SourceItem(BaseModel):
    id: int
    title: str
    url: str
    domain: str
    snippet: str = ""
    relevance: int = Field(default=80, ge=0, le=100)
    verified: bool = False
    source_type: str = "网页来源"


class ResearchEvent(BaseModel):
    message: str
    detail: str = ""
    timestamp: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )


class ResearchTask(BaseModel):
    id: str
    query: str
    depth: ResearchDepth
    status: TaskStatus = TaskStatus.QUEUED
    stage: Literal["planning", "searching", "reading", "verifying", "writing"] = (
        "planning"
    )
    progress: int = 0
    plan: list[str] = Field(default_factory=list)
    sources: list[SourceItem] = Field(default_factory=list)
    events: list[ResearchEvent] = Field(default_factory=list)
    report: str | None = None
    error: str | None = None
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )
    updated_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )


class CreateResearchResponse(BaseModel):
    task_id: str
    status: TaskStatus


class HealthResponse(BaseModel):
    status: str
    model: str

