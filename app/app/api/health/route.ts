import { NextResponse } from "next/server";
import { config } from "@/lib/server/config";

export const runtime = "nodejs";

export function GET() {
  return NextResponse.json({ status: "ok", model: config.deepseekModel });
}
