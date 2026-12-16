import type { ResearchDepth, ResearchTask } from "@/types/research";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    const message = payload?.detail ?? `请求失败：${response.status}`;
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

export async function createResearch(
  query: string,
  depth: ResearchDepth,
): Promise<ResearchTask> {
  return request("/api/research", {
    method: "POST",
    body: JSON.stringify({ query, depth }),
  });
}

/** 无状态分步推进：随请求回传当前任务快照，返回推进一个阶段后的新快照。 */
export async function advanceResearch(task: ResearchTask): Promise<ResearchTask> {
  return request("/api/research/step", {
    method: "POST",
    body: JSON.stringify({ task }),
    cache: "no-store",
  });
}
