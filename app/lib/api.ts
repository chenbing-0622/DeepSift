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
): Promise<{ task_id: string }> {
  return request("/api/research", {
    method: "POST",
    body: JSON.stringify({ query, depth }),
  });
}

export async function getResearch(taskId: string): Promise<ResearchTask> {
  return request(`/api/research/${taskId}`, { cache: "no-store" });
}

export async function listResearch(): Promise<ResearchTask[]> {
  return request("/api/research", { cache: "no-store" });
}

