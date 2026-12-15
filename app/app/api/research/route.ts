import { after, NextResponse } from "next/server";
import { runResearch } from "@/lib/server/research-agent";
import { createTask, listTasks } from "@/lib/server/store";
import type { ResearchDepth, ResearchTask } from "@/types/research";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

const depths = new Set<ResearchDepth>(["quick", "standard", "deep"]);

export function GET() {
  return NextResponse.json(listTasks());
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    query?: unknown;
    depth?: unknown;
  } | null;
  const query = typeof body?.query === "string" ? body.query.trim() : "";
  const depth = depths.has(body?.depth as ResearchDepth)
    ? (body?.depth as ResearchDepth)
    : "standard";

  if (query.length < 3 || query.length > 1000) {
    return NextResponse.json(
      { detail: "研究问题长度应为 3 到 1000 个字符" },
      { status: 400 },
    );
  }

  const now = new Date().toISOString();
  const task: ResearchTask = {
    id: crypto.randomUUID().replaceAll("-", ""),
    query,
    depth,
    status: "queued",
    stage: "planning",
    progress: 0,
    plan: [],
    sources: [],
    events: [],
    report: null,
    error: null,
    created_at: now,
    updated_at: now,
  };

  createTask(task);
  after(() => runResearch(task.id, query, depth));
  return NextResponse.json(
    { task_id: task.id, status: task.status },
    { status: 202 },
  );
}
