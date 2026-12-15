export type ResearchDepth = "quick" | "standard" | "deep";

export type TaskStatus = "queued" | "running" | "completed" | "failed";

export type ResearchStage =
  | "planning"
  | "searching"
  | "reading"
  | "verifying"
  | "writing";

export interface SourceItem {
  id: number;
  title: string;
  url: string;
  domain: string;
  snippet: string;
  relevance: number;
  verified: boolean;
  source_type: string;
}

export interface ResearchEvent {
  message: string;
  detail: string;
  timestamp: string;
}

export interface ResearchTask {
  id: string;
  query: string;
  depth: ResearchDepth;
  status: TaskStatus;
  stage: ResearchStage;
  progress: number;
  plan: string[];
  sources: SourceItem[];
  events: ResearchEvent[];
  report: string | null;
  error: string | null;
  created_at: string;
  updated_at: string;
}
