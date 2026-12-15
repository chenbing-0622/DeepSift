import type { ResearchEvent, ResearchTask } from "@/types/research";

declare global {
  var __deepSiftTasks: Map<string, ResearchTask> | undefined;
}

const tasks = globalThis.__deepSiftTasks ?? new Map<string, ResearchTask>();
globalThis.__deepSiftTasks = tasks;

export function createTask(task: ResearchTask) {
  tasks.set(task.id, task);
}

export function getTask(id: string) {
  return tasks.get(id) ?? null;
}

export function listTasks() {
  return [...tasks.values()].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function updateTask(id: string, patch: Partial<ResearchTask>) {
  const current = tasks.get(id);
  if (!current) return null;
  const next = { ...current, ...patch, updated_at: new Date().toISOString() };
  tasks.set(id, next);
  return next;
}

export function addEvent(id: string, message: string, detail = "") {
  const current = tasks.get(id);
  if (!current) return;
  const event: ResearchEvent = { message, detail, timestamp: new Date().toISOString() };
  updateTask(id, { events: [...current.events, event] });
}
