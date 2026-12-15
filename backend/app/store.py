import asyncio
from datetime import datetime, timezone

from app.schemas import ResearchEvent, ResearchTask


class ResearchStore:
    def __init__(self) -> None:
        self._tasks: dict[str, ResearchTask] = {}
        self._lock = asyncio.Lock()

    async def create(self, task: ResearchTask) -> None:
        async with self._lock:
            self._tasks[task.id] = task

    async def get(self, task_id: str) -> ResearchTask | None:
        async with self._lock:
            return self._tasks.get(task_id)

    async def list(self) -> list[ResearchTask]:
        async with self._lock:
            return sorted(
                self._tasks.values(),
                key=lambda item: item.created_at,
                reverse=True,
            )

    async def update(self, task_id: str, **changes: object) -> None:
        async with self._lock:
            task = self._tasks[task_id]
            for key, value in changes.items():
                setattr(task, key, value)
            task.updated_at = datetime.now(timezone.utc)

    async def add_event(
        self,
        task_id: str,
        message: str,
        detail: str = "",
    ) -> None:
        async with self._lock:
            task = self._tasks[task_id]
            task.events.append(ResearchEvent(message=message, detail=detail))
            task.updated_at = datetime.now(timezone.utc)


store = ResearchStore()

