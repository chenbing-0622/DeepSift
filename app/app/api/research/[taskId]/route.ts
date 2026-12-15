import { NextResponse } from "next/server";
import { getTask } from "@/lib/server/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ taskId: string }> },
) {
  const { taskId } = await params;
  const task = getTask(taskId);
  if (!task) {
    return NextResponse.json({ detail: "研究任务不存在" }, { status: 404 });
  }
  return NextResponse.json(task);
}
