import asyncio
from uuid import uuid4

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.schemas import (
    CreateResearchResponse,
    HealthResponse,
    ResearchRequest,
    ResearchTask,
)
from app.services.research_agent import DeepResearchAgent
from app.store import store


settings = get_settings()
app = FastAPI(
    title="DeepSift API",
    description="自主检索、阅读、验证并生成引用报告的研究 Agent",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    return HealthResponse(status="ok", model=settings.deepseek_model)


@app.post("/api/research", response_model=CreateResearchResponse, status_code=202)
async def create_research(payload: ResearchRequest) -> CreateResearchResponse:
    task_id = uuid4().hex
    task = ResearchTask(
        id=task_id,
        query=payload.query,
        depth=payload.depth,
    )
    await store.create(task)

    agent = DeepResearchAgent(settings, store)
    asyncio.create_task(
        agent.run(task_id, payload.query, payload.depth),
        name=f"research-{task_id}",
    )

    return CreateResearchResponse(task_id=task_id, status=task.status)


@app.get("/api/research", response_model=list[ResearchTask])
async def list_research() -> list[ResearchTask]:
    return await store.list()


@app.get("/api/research/{task_id}", response_model=ResearchTask)
async def get_research(task_id: str) -> ResearchTask:
    task = await store.get(task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="研究任务不存在")
    return task

