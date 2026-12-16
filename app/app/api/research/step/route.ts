import { NextResponse } from "next/server";
import { runNextStage } from "@/lib/server/research-agent";
import type { ResearchDepth, ResearchStage, ResearchTask, TaskStatus } from "@/types/research";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// 单个阶段最长约为一次 DeepSeek 调用（内部已设 90s 超时），
// 请同时在 EdgeOne Pages 控制台把函数超时调到 ≥ 120 秒。
export const maxDuration = 120;

const depths = new Set<ResearchDepth>(["quick", "standard", "deep"]);
const stages = new Set<ResearchStage>([
  "planning",
  "searching",
  "reading",
  "verifying",
  "writing",
]);
const statuses = new Set<TaskStatus>(["queued", "running", "completed", "failed"]);

/** 任务状态由客户端回传，属于不可信输入，这里做结构白名单校验。 */
function parseTask(value: unknown): ResearchTask | null {
  if (typeof value !== "object" || value === null) return null;
  const task = value as Partial<ResearchTask>;
  if (typeof task.id !== "string" || !/^[0-9a-f]{32}$/.test(task.id)) return null;
  if (typeof task.query !== "string" || task.query.length < 3 || task.query.length > 1000) {
    return null;
  }
  if (!depths.has(task.depth as ResearchDepth)) return null;
  if (!statuses.has(task.status as TaskStatus)) return null;
  if (!stages.has(task.stage as ResearchStage)) return null;
  if (
    !Array.isArray(task.plan) ||
    !Array.isArray(task.queries) ||
    !Array.isArray(task.sources) ||
    !Array.isArray(task.events)
  ) {
    return null;
  }
  if (task.plan.length > 20 || task.queries.length > 20 || task.sources.length > 30) return null;
  if (task.events.length > 60) return null;
  return task as ResearchTask;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { task?: unknown } | null;
  const task = parseTask(body?.task);
  if (!task) {
    return NextResponse.json({ detail: "任务状态无效" }, { status: 400 });
  }

  const updated = await runNextStage(task);
  return NextResponse.json(updated);
}
