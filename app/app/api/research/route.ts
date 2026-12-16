import { NextResponse } from "next/server";
import type { ResearchDepth, ResearchTask } from "@/types/research";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const depths = new Set<ResearchDepth>(["quick", "standard", "deep"]);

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
    queries: [],
    sources: [],
    evidence: null,
    events: [],
    report: null,
    error: null,
    created_at: now,
    updated_at: now,
  };

  // 无状态设计：直接返回完整任务，由客户端逐步调用 /api/research/step 推进。
  return NextResponse.json(task);
}
