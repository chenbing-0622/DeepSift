"use client";

import {
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Database,
  ExternalLink,
  FileText,
  History,
  LoaderCircle,
  Menu,
  Moon,
  Paperclip,
  Play,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";

import { advanceResearch, createResearch } from "@/lib/api";
import type { ResearchDepth, ResearchTask } from "@/types/research";
import { BrandMark } from "./brand-mark";
import { ProgressRing } from "./progress-ring";
import { StageProgress } from "./stage-progress";

const DEFAULT_QUERY = "研究生成式 AI 对软件工程岗位的影响";

// 服务端无状态（适配 EdgeOne Pages），历史记录保存在浏览器本地。
const HISTORY_KEY = "deepsift.tasks";
const HISTORY_LIMIT = 10;

function loadHistory(): ResearchTask[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? (JSON.parse(raw) as ResearchTask[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveTaskToHistory(task: ResearchTask) {
  try {
    // 正文已在报告阶段清除，这里再去掉 snippet 以外的冗余，控制本地体积。
    const slim: ResearchTask = {
      ...task,
      sources: task.sources.map(({ content: _content, ...rest }) => rest),
    };
    const next = [
      slim,
      ...loadHistory().filter((item) => item.id !== task.id),
    ].slice(0, HISTORY_LIMIT);
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // 本地存储不可用或超额时忽略历史。
  }
}

export function ResearchDashboard() {
  const [query, setQuery] = useState(DEFAULT_QUERY);
  const [depth, setDepth] = useState<ResearchDepth>("standard");
  const [task, setTask] = useState<ResearchTask | null>(null);
  const [history, setHistory] = useState<ResearchTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [retryTick, setRetryTick] = useState(0);
  const advancingRef = useRef<string | null>(null);

  const refreshHistory = useCallback(() => {
    setHistory(loadHistory());
  }, []);

  useEffect(() => {
    refreshHistory();
  }, [refreshHistory]);

  // 无状态分步推进：每个 effect 周期调用一次 /api/research/step，
  // 直到任务完成或失败，避免长连接与后台任务，适配 Serverless 函数超时。
  useEffect(() => {
    if (!task || task.status === "completed" || task.status === "failed") {
      return;
    }

    const key = `${task.id}:${task.stage}:${task.status}`;
    if (advancingRef.current === key) return;
    advancingRef.current = key;

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const nextTask = await advanceResearch(task);
        if (cancelled) return;
        setTask(nextTask);
        if (nextTask.status === "completed" || nextTask.status === "failed") {
          saveTaskToHistory(nextTask);
          refreshHistory();
          if (nextTask.status === "completed") {
            setShowReport(true);
          } else {
            setError(nextTask.error ?? "研究任务失败");
          }
        }
      } catch (requestError) {
        if (cancelled) return;
        setError(
          requestError instanceof Error ? requestError.message : "无法推进研究进度",
        );
        advancingRef.current = null;
        setRetryTick((value) => value + 1);
      }
    }, 1200);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      // 重置守卫，避免 StrictMode 双挂载或重新打开同一任务时永久阻塞推进。
      advancingRef.current = null;
    };
  }, [task, refreshHistory, retryTick]);

  async function startResearch() {
    if (query.trim().length < 3) {
      setError("请输入至少 3 个字符的研究问题。");
      return;
    }

    setLoading(true);
    setError(null);
    setShowReport(false);
    try {
      const created = await createResearch(query.trim(), depth);
      setTask(created);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "研究任务创建失败，请检查模型配置。",
      );
    } finally {
      setLoading(false);
    }
  }

  function openTask(selected: ResearchTask) {
    setTask(selected);
    setQuery(selected.query);
    setShowReport(selected.status === "completed");
    setMobileNav(false);
  }

  const outline = useMemo(
    () => [
      ["执行摘要", "研究问题、方法和核心结论"],
      ["核心发现", "关键数据与重要变化"],
      ["详细分析", "从多个维度展开论证"],
      ["风险与局限", "证据缺口与未来展望"],
    ],
    [],
  );

  const displayProgress = task?.progress ?? 0;
  const currentAction = task?.events.at(-1)?.message ?? "等待开始新的研究";

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      {mobileNav ? (
        <button
          aria-label="关闭导航"
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setMobileNav(false)}
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col bg-[#0f172a] px-4 py-5 text-slate-200 transition-transform lg:sticky lg:top-0 lg:h-screen ${
          mobileNav ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <BrandMark />
            <span className="text-xl font-bold tracking-tight text-white">DeepSift</span>
          </div>
          <button
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 lg:hidden"
            onClick={() => setMobileNav(false)}
          >
            <X size={18} />
          </button>
        </div>

        <button
          className="mt-7 flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 font-semibold text-white shadow-lg shadow-indigo-950/30 transition hover:brightness-110"
          onClick={() => {
            setTask(null);
            setQuery("");
            setShowReport(false);
            setMobileNav(false);
          }}
        >
          <Plus size={18} /> 新建研究
        </button>

        <nav className="mt-5 space-y-1 text-sm">
          <NavItem active icon={FileText} label="研究工作台" />
          <NavItem icon={History} label="研究历史" />
          <NavItem icon={Database} label="知识库" />
          <NavItem icon={BookOpen} label="模板库" />
          <NavItem icon={Settings} label="设置" />
        </nav>

        <div className="mt-5 min-h-0 flex-1 border-t border-white/10 pt-5">
          <p className="px-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
            最近的研究
          </p>
          <div className="scrollbar-thin mt-3 max-h-[42vh] space-y-1 overflow-y-auto">
            {history.length ? (
              history.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  className={`w-full rounded-xl px-3 py-3 text-left transition hover:bg-white/10 ${
                    task?.id === item.id ? "bg-indigo-500/15" : ""
                  }`}
                  onClick={() => openTask(item)}
                >
                  <p className="line-clamp-2 text-sm font-medium text-slate-200">
                    {item.query}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.status === "completed"
                      ? "已完成"
                      : item.status === "failed"
                        ? "研究失败"
                        : `进行中 · ${item.progress}%`}
                  </p>
                </button>
              ))
            ) : (
              <p className="px-2 py-3 text-xs leading-5 text-slate-500">
                完成第一项研究后，历史记录会显示在这里。
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 border-t border-white/10 px-2 pt-4">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
            D
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">DeepSift 用户</p>
            <p className="text-xs text-indigo-400">本地开发版</p>
          </div>
          <ChevronRight size={16} className="text-slate-500" />
        </div>
      </aside>

      <main className="min-w-0">
        <header className="flex items-start justify-between px-5 pb-5 pt-6 sm:px-8 lg:px-10">
          <div className="flex items-start gap-3">
            <button
              className="mt-1 rounded-lg border border-slate-200 bg-white p-2 text-slate-600 shadow-sm lg:hidden"
              onClick={() => setMobileNav(true)}
              aria-label="打开导航"
            >
              <Menu size={18} />
            </button>
            <div>
              <h1 className="text-2xl font-bold tracking-[-0.03em] text-slate-950 sm:text-3xl">
                深度研究工作台
              </h1>
              <p className="mt-1 text-sm text-slate-500">让复杂的问题，获得可靠的答案</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-slate-500">
            <button className="rounded-full p-2 hover:bg-white" aria-label="切换主题">
              <Moon size={18} />
            </button>
            <button className="relative rounded-full p-2 hover:bg-white" aria-label="通知">
              <Bell size={18} />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
            </button>
            <span className="ml-1 grid h-9 w-9 place-items-center rounded-full bg-indigo-100 font-semibold text-indigo-600">
              D
            </span>
          </div>
        </header>

        <div className="px-5 pb-10 sm:px-8 lg:px-10">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card sm:p-5">
            <label className="sr-only" htmlFor="research-query">
              输入研究问题
            </label>
            <div className="flex gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 focus-within:border-indigo-300 focus-within:ring-4 focus-within:ring-indigo-100">
              <Sparkles className="mt-0.5 shrink-0 text-indigo-500" size={20} />
              <textarea
                id="research-query"
                className="min-h-14 flex-1 resize-none bg-transparent text-sm font-medium leading-6 text-slate-900 outline-none placeholder:text-slate-400 sm:text-base"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="输入你想深入研究的问题……"
              />
            </div>

            <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <button className="flex items-center gap-2 self-start rounded-lg px-2 py-2 text-sm text-slate-500 hover:bg-slate-50">
                <Paperclip size={17} /> 添加附件
              </button>
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-slate-500" htmlFor="depth">
                  深度
                </label>
                <select
                  id="depth"
                  value={depth}
                  onChange={(event) => setDepth(event.target.value as ResearchDepth)}
                  className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none"
                >
                  <option value="quick">快速</option>
                  <option value="standard">标准</option>
                  <option value="deep">深入</option>
                </select>
                <button
                  disabled={
                    loading || task?.status === "running" || task?.status === "queued"
                  }
                  onClick={() => void startResearch()}
                  className="flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <LoaderCircle className="animate-spin" size={16} />
                  ) : (
                    <Play fill="currentColor" size={15} />
                  )}
                  开始研究
                </button>
              </div>
            </div>
          </section>

          {error ? (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : null}

          <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
            <section className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                    <FileText size={21} />
                  </span>
                  <div>
                    <h2 className="line-clamp-2 text-lg font-bold text-slate-900">
                      {task?.query ?? "开始一项新的深度研究"}
                    </h2>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <Clock3 size={13} />
                      {task
                        ? task.status === "completed"
                          ? "研究已完成"
                          : `正在研究 · ${displayProgress}%`
                        : "提交问题后，Agent 将自动规划并检索来源"}
                    </p>
                  </div>
                </div>
                {task?.report ? (
                  <button
                    onClick={() => setShowReport((value) => !value)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    {showReport ? "查看过程" : "阅读报告"}
                  </button>
                ) : null}
              </div>

              <div className="mt-6 border-y border-slate-100 py-5">
                <StageProgress
                  stage={task?.stage ?? "planning"}
                  completed={task?.status === "completed"}
                />
              </div>

              {showReport && task?.report ? (
                <article className="report-markdown scrollbar-thin mt-6 max-h-[720px] overflow-y-auto pr-2">
                  <ReactMarkdown>{task.report}</ReactMarkdown>
                </article>
              ) : (
                <div className="mt-5 grid gap-4 lg:grid-cols-[0.9fr_1.35fr]">
                  <section className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-slate-900">研究动态</h3>
                      <span className="flex items-center gap-1.5 text-xs text-emerald-600">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" /> 实时更新
                      </span>
                    </div>
                    <div className="mt-4 space-y-0">
                      {task?.events.length ? (
                        task.events.map((event, index) => (
                          <div key={`${event.timestamp}-${index}`} className="relative flex gap-3 pb-5 last:pb-0">
                            {index < task.events.length - 1 ? (
                              <span className="absolute left-[9px] top-5 h-[calc(100%-16px)] w-px bg-indigo-200" />
                            ) : null}
                            <span className="relative mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-indigo-500 text-white">
                              <CheckCircle2 size={12} />
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-800">{event.message}</p>
                              <p className="mt-1 text-xs leading-5 text-slate-500">{event.detail}</p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <EmptyState
                          icon={Search}
                          title="尚未开始检索"
                          detail="输入研究问题，DeepSift 会在这里展示完整研究过程。"
                        />
                      )}
                    </div>
                  </section>

                  <section className="min-w-0 rounded-xl border border-slate-200 p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-slate-900">
                        关键来源 <span className="text-slate-400">({task?.sources.length ?? 0})</span>
                      </h3>
                    </div>
                    <div className="scrollbar-thin mt-3 max-h-[420px] space-y-2 overflow-y-auto pr-1">
                      {task?.sources.length ? (
                        task.sources.map((source) => (
                          <a
                            key={source.url}
                            href={source.url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-indigo-200 hover:bg-indigo-50/30"
                          >
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-xs font-bold uppercase text-slate-500">
                              {source.domain.slice(0, 2)}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-semibold text-slate-800">
                                {source.title}
                              </span>
                              <span className="mt-1 block truncate text-xs text-slate-400">
                                {source.domain}
                              </span>
                            </span>
                            <span className="hidden rounded-full bg-blue-50 px-2 py-1 text-[11px] font-medium text-blue-600 sm:inline">
                              相关性 {source.relevance}%
                            </span>
                            {source.verified ? (
                              <span className="hidden items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-600 md:flex">
                                <ShieldCheck size={11} /> 已读取
                              </span>
                            ) : null}
                            <ExternalLink size={14} className="shrink-0 text-slate-400" />
                          </a>
                        ))
                      ) : (
                        <EmptyState
                          icon={Database}
                          title="来源等待发现"
                          detail="检索开始后，高相关来源会出现在这里。"
                        />
                      )}
                    </div>
                  </section>
                </div>
              )}
            </section>

            <aside className="space-y-5">
              <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
                <h2 className="font-bold text-slate-900">研究进度</h2>
                <div className="mt-5 flex items-center gap-5">
                  <ProgressRing progress={displayProgress} />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{currentAction}</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {task
                        ? `${task.events.length} 条研究动态 · ${task.sources.length} 个来源`
                        : "等待任务开始"}
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
                <h2 className="font-bold text-slate-900">报告大纲</h2>
                <div className="mt-4 space-y-2">
                  {outline.map(([title, detail], index) => (
                    <div
                      key={title}
                      className={`flex items-center gap-3 rounded-xl p-3 ${
                        index === 0 ? "bg-indigo-50" : ""
                      }`}
                    >
                      <span
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${
                          index === 0
                            ? "bg-white text-indigo-600 shadow-sm"
                            : "bg-slate-50 text-slate-500"
                        }`}
                      >
                        {index === 0 ? <FileText size={16} /> : <BookOpen size={16} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-800">{title}</p>
                        <p className="mt-0.5 truncate text-[11px] text-slate-400">{detail}</p>
                      </div>
                      <span
                        className={`h-4 w-4 rounded-full border-2 ${
                          task?.status === "completed"
                            ? "border-indigo-500 bg-indigo-500 shadow-[inset_0_0_0_3px_white]"
                            : "border-slate-300"
                        }`}
                      />
                    </div>
                  ))}
                </div>
              </section>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}

function NavItem({
  icon: Icon,
  label,
  active = false,
}: {
  icon: typeof FileText;
  label: string;
  active?: boolean;
}) {
  return (
    <button
      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 transition ${
        active
          ? "bg-slate-800 font-semibold text-white"
          : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
      }`}
    >
      <Icon size={17} /> {label}
    </button>
  );
}

function EmptyState({
  icon: Icon,
  title,
  detail,
}: {
  icon: typeof Search;
  title: string;
  detail: string;
}) {
  return (
    <div className="grid min-h-40 place-items-center px-4 text-center">
      <div>
        <span className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-slate-50 text-slate-400">
          <Icon size={18} />
        </span>
        <p className="mt-3 text-sm font-semibold text-slate-700">{title}</p>
        <p className="mt-1 text-xs leading-5 text-slate-400">{detail}</p>
      </div>
    </div>
  );
}

