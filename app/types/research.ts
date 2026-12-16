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
  /** 阅读阶段抓取的正文，仅在读→验证阶段间由客户端随任务状态回传，报告完成后清除 */
  content?: string;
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
  /** 规划阶段生成、检索阶段消费的搜索词，随任务状态往返于客户端 */
  queries: string[];
  sources: SourceItem[];
  /** 交叉验证阶段的证据笔记 */
  evidence: string | null;
  events: ResearchEvent[];
  report: string | null;
  error: string | null;
  created_at: string;
  updated_at: string;
}
