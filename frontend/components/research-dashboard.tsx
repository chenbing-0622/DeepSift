"use client";

import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Database,
  ExternalLink,
  FileSearch,
  FileText,
  Globe2,
  History,
  Layers3,
  LoaderCircle,
  Menu,
  Moon,
  Network,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Waypoints,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";

import { createResearch, getResearch, listResearch } from "@/lib/api";
import type { ResearchDepth, ResearchTask } from "@/types/research";
import { BrandMark } from "./brand-mark";
import { ProgressRing } from "./progress-ring";
import { StageProgress } from "./stage-progress";

const DEFAULT_QUERY = "研究生成式 AI 对软件工程岗位的影响";

const SUGGESTIONS = [
  "新能源汽车出海趋势",
  "RAG 在企业知识库中的应用",
  "AI Agent 商业化观察",
];

const DEPTHS: Array<{ value: ResearchDepth; label: string; hint: string }> = [
  { value: "quick", label: "快速", hint: "快速了解" },
  { value: "standard", label: "标准", hint: "均衡研究" },
  { value: "deep", label: "深入", hint: "全面分析" },
];

export function ResearchDashboard() {
  const [query, setQuery] = useState(DEFAULT_QUERY);
  const [depth, setDepth] = useState<ResearchDepth>("standard");
  const [task, setTask] = useState<ResearchTask | null>(null);
  const [history, setHistory] = useState<ResearchTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [showReport, setShowReport] = useState(false);

  const refreshHistory = useCallback(async () => {
    try {
      setHistory(await listResearch());
    } catch {
      // 后端尚未启动时保持首屏可用。
    }
  }, []);

  useEffect(() => {
    void refreshHistory();
  }, [refreshHistory]);

  useEffect(() => {
    if (!task || task.status === "completed" || task.status === "failed") {
      return;
    }

    const timer = window.setInterval(async () => {
      try {
        const nextTask = await getResearch(task.id);
        setTask(nextTask);
        if (nextTask.status === "completed") {
          setShowReport(true);
          void refreshHistory();
        }
      } catch (requestError) {
        setError(
          requestError instanceof Error ? requestError.message : "无法刷新研究进度",
        );
      }
    }, 1800);

    return () => window.clearInterval(timer);
  }, [task, refreshHistory]);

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
      const nextTask = await getResearch(created.task_id);
      setTask(nextTask);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "研究任务创建失败，请检查后端服务。",
      );
    } finally {
      setLoading(false);
    }
  }

  async function openTask(taskId: string) {
    try {
      const selected = await getResearch(taskId);
      setTask(selected);
      setQuery(selected.query);
      setDepth(selected.depth);
      setShowReport(selected.status === "completed");
      setMobileNav(false);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "任务读取失败");
    }
  }

  function resetResearch() {
    setTask(null);
    setQuery("");
    setError(null);
    setShowReport(false);
    setMobileNav(false);
  }

  const outline = useMemo(
    () => [
      ["01", "执行摘要", "研究问题、方法和核心结论"],
      ["02", "核心发现", "关键数据与重要变化"],
      ["03", "详细分析", "从多个维度展开论证"],
      ["04", "风险与局限", "证据缺口与未来展望"],
    ],
    [],
  );

  const displayProgress = task?.progress ?? 0;
  const currentAction = task?.events.at(-1)?.message ?? "准备就绪，等待你的研究命题";
  const isRunning = loading || task?.status === "running" || task?.status === "queued";

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      {mobileNav ? (
        <button
          aria-label="关闭导航"
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileNav(false)}
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-white/[0.06] bg-[#121522] px-4 py-5 text-slate-300 transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen ${
          mobileNav ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <BrandMark />
            <div>
              <span className="block text-[19px] font-bold tracking-[-0.04em] text-white">DeepSift</span>
              <span className="block text-[9px] font-medium uppercase tracking-[0.2em] text-slate-500">Research agent</span>
            </div>
          </div>
          <button
            aria-label="关闭导航"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 lg:hidden"
            onClick={() => setMobileNav(false)}
          >
            <X size={18} />
          </button>
        </div>

        <button
          className="group mt-8 flex h-11 items-center justify-between rounded-xl bg-[#7165e8] px-4 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(113,101,232,0.22)] transition hover:bg-[#7f73ed]"
          onClick={resetResearch}
        >
          <span className="flex items-center gap-2.5"><Plus size={17} /> 新建研究</span>
          <span className="grid h-5 w-5 place-items-center rounded-md bg-white/15 text-xs transition group-hover:rotate-90">+</span>
        </button>

        <p className="mb-2 mt-7 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600">工作空间</p>
        <nav className="space-y-1 text-sm">
          <NavItem active icon={FileText} label="研究工作台" />
          <NavItem icon={History} label="研究历史" />
          <NavItem icon={Database} label="知识库" />
          <NavItem icon={BookOpen} label="模板库" />
          <NavItem icon={Settings} label="设置" />
        </nav>

        <div className="mt-7 min-h-0 flex-1 border-t border-white/[0.07] pt-5">
          <div className="flex items-center justify-between px-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600">最近的研究</p>
            <span className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-slate-500">{history.length}</span>
          </div>
          <div className="scrollbar-thin mt-3 max-h-[38vh] space-y-1 overflow-y-auto">
            {history.length ? (
              history.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  className={`group w-full rounded-xl border px-3 py-3 text-left transition ${
                    task?.id === item.id
                      ? "border-[#7165e8]/30 bg-[#7165e8]/10"
                      : "border-transparent hover:border-white/[0.06] hover:bg-white/[0.04]"
                  }`}
                  onClick={() => void openTask(item.id)}
                >
                  <p className="line-clamp-2 text-[13px] font-medium leading-5 text-slate-300 transition group-hover:text-white">{item.query}</p>
                  <p className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-600">
                    <span className={`h-1.5 w-1.5 rounded-full ${item.status === "completed" ? "bg-emerald-400" : "bg-amber-400"}`} />
                    {item.status === "completed" ? "研究完成" : `进行中 · ${item.progress}%`}
                  </p>
                </button>
              ))
            ) : (
              <div className="mx-2 rounded-xl border border-dashed border-white/[0.08] px-3 py-5 text-center">
                <History className="mx-auto text-slate-700" size={18} />
                <p className="mt-2 text-xs leading-5 text-slate-600">完成第一项研究后<br />记录会保存在这里</p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-white/[0.07] bg-white/[0.035] p-3.5">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-400/10 text-emerald-400"><ShieldCheck size={16} /></span>
            <div>
              <p className="text-xs font-semibold text-slate-300">可信研究模式</p>
              <p className="mt-0.5 text-[10px] text-slate-600">来源可追溯 · 结论可验证</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 px-2 pb-1 pt-4">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-[#e6e1ff] text-xs font-bold text-[#5c4dcc]">D</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-slate-300">DeepSift 用户</p>
            <p className="mt-0.5 flex items-center gap-1 text-[10px] text-slate-600"><span className="h-1 w-1 rounded-full bg-emerald-400" /> 本地开发版</p>
          </div>
          <ChevronRight size={14} className="text-slate-700" />
        </div>
      </aside>

      <main className="min-w-0">
        <header className="mx-auto flex max-w-[1500px] items-center justify-between px-5 pb-2 pt-6 sm:px-8 lg:px-10 lg:pt-7">
          <div className="flex items-center gap-3">
            <button
              className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm lg:hidden"
              onClick={() => setMobileNav(true)}
              aria-label="打开导航"
            >
              <Menu size={18} />
            </button>
            <div>
              <div className="flex items-center gap-2 text-[11px] font-medium text-slate-400">
                <span>工作空间</span><ChevronRight size={12} /><span className="text-slate-600">深度研究工作台</span>
              </div>
              <p className="mt-1 text-sm font-semibold tracking-tight text-slate-800">早上好，开始今天的探索吧</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400">
            <div className="mr-2 hidden items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50/70 px-3 py-1.5 text-[11px] font-medium text-emerald-700 sm:flex">
              <span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" /><span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" /></span>
              Agent 已就绪
            </div>
            <button className="grid h-9 w-9 place-items-center rounded-xl hover:bg-white hover:text-slate-700 hover:shadow-sm" aria-label="切换主题"><Moon size={17} /></button>
            <button className="relative grid h-9 w-9 place-items-center rounded-xl hover:bg-white hover:text-slate-700 hover:shadow-sm" aria-label="通知">
              <Bell size={17} /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-500 ring-2 ring-[#f6f7fb]" />
            </button>
            <span className="ml-1 grid h-9 w-9 place-items-center rounded-xl bg-[#191c2e] text-xs font-bold text-white shadow-sm">D</span>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] px-5 pb-12 pt-5 sm:px-8 lg:px-10">
          <section className="research-hero relative overflow-hidden rounded-[26px] bg-[#191c2e] p-5 text-white shadow-[0_20px_55px_rgba(25,28,46,0.12)] sm:p-7 lg:p-8">
            <div className="hero-grid absolute inset-0 opacity-40" />
            <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#7165e8]/20 blur-[80px]" />
            <div className="relative z-10 xl:pr-[250px]">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#bcb4ff]">
                <Sparkles size={12} /> Deep research agent
              </div>
              <h1 className="mt-4 max-w-2xl text-[28px] font-bold leading-[1.2] tracking-[-0.045em] sm:text-[34px] lg:text-[38px]">
                把复杂问题，<span className="text-[#b9b0ff]">研究清楚。</span>
              </h1>
              <p className="mt-2.5 max-w-xl text-sm leading-6 text-slate-400">自主规划、检索、阅读与交叉验证，为你交付一份有来源、有洞察的深度研究报告。</p>

              <div className="mt-6 rounded-2xl bg-white p-3.5 text-slate-900 shadow-[0_18px_45px_rgba(0,0,0,0.18)] sm:p-4">
                <label className="mb-1.5 flex items-center gap-2 px-1 text-[11px] font-semibold text-slate-500" htmlFor="research-query">
                  <FileSearch size={14} className="text-[#7165e8]" /> 你的研究命题
                </label>
                <textarea
                  id="research-query"
                  className="min-h-[68px] w-full resize-none rounded-xl bg-transparent px-1 py-1 text-[15px] font-medium leading-7 text-slate-800 outline-none placeholder:font-normal placeholder:text-slate-400 sm:text-base"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="输入一个值得深入研究的问题，例如：未来三年，AI 将如何改变内容行业？"
                />
                <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-slate-100 px-1 pt-3">
                  <span className="mr-0.5 text-[11px] text-slate-400">试试这些</span>
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => setQuery(suggestion)}
                      className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-500 ring-1 ring-inset ring-slate-200/70 transition hover:bg-[#f0edff] hover:text-[#6254d9] hover:ring-[#d8d1ff]"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.05] p-1">
                  {DEPTHS.map((item) => (
                    <button
                      key={item.value}
                      title={item.hint}
                      aria-pressed={depth === item.value}
                      onClick={() => setDepth(item.value)}
                      className={`flex-1 rounded-lg px-4 py-2 text-xs font-medium transition sm:flex-none ${
                        depth === item.value ? "bg-white/[0.13] text-white shadow-sm" : "text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <button
                  disabled={isRunning}
                  onClick={() => void startResearch()}
                  className="group flex h-11 items-center justify-center gap-2.5 rounded-xl bg-[#8072ef] px-5 text-sm font-semibold text-white shadow-[0_10px_25px_rgba(113,101,232,0.25)] transition hover:bg-[#8c7ff4] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isRunning ? <LoaderCircle className="animate-spin" size={16} /> : <Sparkles size={16} />}
                  {isRunning ? "研究进行中" : "开始深度研究"}
                  {!isRunning ? <ArrowRight size={15} className="transition group-hover:translate-x-0.5" /> : null}
                </button>
              </div>
            </div>

            <div className="pointer-events-none absolute right-8 top-16 hidden h-44 w-44 place-items-center xl:grid">
              <div className="absolute h-44 w-44 rounded-full border border-white/[0.07]" />
              <div className="absolute h-32 w-32 rounded-full border border-dashed border-[#a69cff]/20 animate-[spin_24s_linear_infinite]" />
              <div className="absolute h-20 w-20 rounded-full border border-white/10 bg-white/[0.04] shadow-[inset_0_0_30px_rgba(113,101,232,0.12)]" />
              <span className="relative grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-[#7165e8] text-white shadow-[0_0_35px_rgba(113,101,232,0.4)]"><Network size={23} /></span>
              <span className="absolute right-1 top-8 grid h-7 w-7 place-items-center rounded-lg border border-white/10 bg-[#25293f] text-[#b9b0ff]"><Globe2 size={13} /></span>
              <span className="absolute bottom-5 left-1 grid h-7 w-7 place-items-center rounded-lg border border-white/10 bg-[#25293f] text-emerald-300"><ShieldCheck size={13} /></span>
            </div>
          </section>

          {error ? (
            <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />{error}
            </div>
          ) : null}

          <div className="mb-4 mt-8 flex items-end justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7165e8]">Research workspace</p>
              <h2 className="mt-1.5 text-xl font-bold tracking-[-0.03em] text-slate-900">研究概览</h2>
            </div>
            <StatusBadge task={task} />
          </div>

          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
            <section className="min-w-0 overflow-hidden rounded-[22px] border border-slate-200/80 bg-white shadow-card">
              <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-start sm:p-6">
                <div className="flex min-w-0 items-start gap-3.5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#f0edff] text-[#7165e8] ring-1 ring-inset ring-[#e5dfff]"><FileText size={20} /></span>
                  <div className="min-w-0">
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">当前研究</p>
                    <h3 className="line-clamp-2 text-[17px] font-bold leading-6 tracking-[-0.02em] text-slate-900">{task?.query ?? "开始一项新的深度研究"}</h3>
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400">
                      <Clock3 size={12} />{task ? task.status === "completed" ? "研究已完成，可阅读完整报告" : `Agent 正在研究 · ${displayProgress}%` : "提交问题后，研究过程将在这里实时呈现"}
                    </p>
                  </div>
                </div>
                {task?.report ? (
                  <button
                    onClick={() => setShowReport((value) => !value)}
                    className="flex shrink-0 items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-[#cfc6ff] hover:bg-[#f8f6ff] hover:text-[#6254d9]"
                  >
                    {showReport ? <Waypoints size={14} /> : <BookOpen size={14} />}{showReport ? "查看研究过程" : "阅读完整报告"}
                  </button>
                ) : null}
              </div>

              {showReport && task?.report ? (
                <article className="report-markdown scrollbar-thin max-h-[760px] overflow-y-auto px-6 py-7 sm:px-9 sm:py-8">
                  <div className="mb-7 flex items-center gap-2 border-b border-slate-100 pb-5 text-xs font-medium text-emerald-600"><ShieldCheck size={15} /> 由 DeepSift 生成 · 多来源交叉验证</div>
                  <ReactMarkdown>{task.report}</ReactMarkdown>
                </article>
              ) : (
                <>
                  <div className="border-b border-slate-100 bg-slate-50/40 px-5 py-6 sm:px-6">
                    <StageProgress stage={task?.stage ?? "planning"} completed={task?.status === "completed"} />
                  </div>

                  {task ? (
                    <div className="grid gap-0 lg:grid-cols-[0.92fr_1.08fr]">
                      <section className="min-w-0 border-b border-slate-100 p-5 lg:border-b-0 lg:border-r sm:p-6">
                        <div className="flex items-center justify-between">
                          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800"><Waypoints size={16} className="text-[#7165e8]" /> 研究动态</h3>
                          <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-medium text-emerald-600"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> 实时更新</span>
                        </div>
                        <div className="scrollbar-thin mt-5 max-h-[430px] overflow-y-auto pr-1">
                          {task.events.length ? task.events.map((event, index) => (
                            <div key={`${event.timestamp}-${index}`} className="relative flex gap-3 pb-5 last:pb-0">
                              {index < task.events.length - 1 ? <span className="absolute left-[9px] top-5 h-[calc(100%-14px)] w-px bg-[#e4e0f8]" /> : null}
                              <span className="relative mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#eeeafd] text-[#7165e8] ring-4 ring-white"><Check size={11} strokeWidth={3} /></span>
                              <div className="min-w-0">
                                <p className="text-[13px] font-semibold leading-5 text-slate-700">{event.message}</p>
                                <p className="mt-1 text-xs leading-5 text-slate-400">{event.detail}</p>
                              </div>
                            </div>
                          )) : <InlineEmpty icon={Search} text="等待 Agent 开始检索" />}
                        </div>
                      </section>

                      <section className="min-w-0 p-5 sm:p-6">
                        <div className="flex items-center justify-between">
                          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800"><Globe2 size={16} className="text-[#7165e8]" /> 关键来源</h3>
                          <span className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">{task.sources.length} 个来源</span>
                        </div>
                        <div className="scrollbar-thin mt-4 max-h-[430px] space-y-2.5 overflow-y-auto pr-1">
                          {task.sources.length ? task.sources.map((source) => (
                            <a
                              key={source.url}
                              href={source.url}
                              target="_blank"
                              rel="noreferrer"
                              className="group flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3 transition hover:border-[#d9d2ff] hover:bg-[#faf9ff]"
                            >
                              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-200/70 bg-white text-[10px] font-bold uppercase text-slate-500 shadow-sm">{source.domain.slice(0, 2)}</span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-[13px] font-semibold text-slate-700">{source.title}</span>
                                <span className="mt-1 flex items-center gap-2 truncate text-[11px] text-slate-400">
                                  {source.domain}{source.verified ? <span className="flex items-center gap-0.5 text-emerald-600"><ShieldCheck size={10} /> 已读取</span> : null}
                                </span>
                              </span>
                              <span className="hidden text-[10px] font-medium text-slate-400 sm:block">相关性 <strong className="text-slate-600">{source.relevance}%</strong></span>
                              <ExternalLink size={13} className="shrink-0 text-slate-300 transition group-hover:text-[#7165e8]" />
                            </a>
                          )) : <InlineEmpty icon={Database} text="高相关来源将在这里汇集" />}
                        </div>
                      </section>
                    </div>
                  ) : (
                    <EmptyWorkspace />
                  )}
                </>
              )}
            </section>

            <aside className="space-y-5">
              <section className="rounded-[22px] border border-slate-200/80 bg-white p-5 shadow-card">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-800">研究进度</h2>
                  <span className="text-[10px] font-medium text-slate-400">OVERVIEW</span>
                </div>
                <div className="mt-5 flex items-center gap-4">
                  <ProgressRing progress={displayProgress} />
                  <div className="min-w-0">
                    <p className="line-clamp-2 text-[13px] font-semibold leading-5 text-slate-700">{currentAction}</p>
                    <p className="mt-1.5 text-[11px] leading-5 text-slate-400">{task ? "Agent 正在持续更新" : "输入命题，启动研究流程"}</p>
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-2 divide-x divide-slate-100 rounded-xl bg-slate-50/80 py-3.5">
                  <div className="text-center"><p className="text-lg font-bold tracking-tight text-slate-800">{task?.events.length ?? 0}</p><p className="mt-0.5 text-[10px] text-slate-400">研究动态</p></div>
                  <div className="text-center"><p className="text-lg font-bold tracking-tight text-slate-800">{task?.sources.length ?? 0}</p><p className="mt-0.5 text-[10px] text-slate-400">可信来源</p></div>
                </div>
              </section>

              <section className="rounded-[22px] border border-slate-200/80 bg-white p-5 shadow-card">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-800">报告结构</h2>
                  <Layers3 size={15} className="text-slate-300" />
                </div>
                <div className="mt-4 space-y-1.5">
                  {outline.map(([number, title, detail], index) => (
                    <div key={title} className={`flex items-center gap-3 rounded-xl p-2.5 ${index === 0 ? "bg-[#f7f5ff]" : ""}`}>
                      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[10px] font-bold ${index === 0 ? "bg-white text-[#7165e8] shadow-sm ring-1 ring-[#e9e4ff]" : "bg-slate-50 text-slate-400"}`}>{number}</span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-slate-700">{title}</p>
                        <p className="mt-0.5 truncate text-[10px] text-slate-400">{detail}</p>
                      </div>
                      {task?.status === "completed" ? <CheckCircle2 size={14} className="shrink-0 text-emerald-500" /> : <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-slate-200" />}
                    </div>
                  ))}
                </div>
              </section>

              <section className="relative overflow-hidden rounded-[22px] bg-[#e9f5f0] p-5 text-[#264b40]">
                <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full border-[18px] border-white/30" />
                <ShieldCheck size={22} className="relative text-emerald-700" />
                <h3 className="relative mt-3 text-sm font-bold">每个结论，都有来路</h3>
                <p className="relative mt-1.5 text-xs leading-5 text-emerald-900/60">自动阅读原始网页、评估来源相关性，并在报告中保留可追溯的引用。</p>
                <span className="relative mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800">多源交叉验证 <ArrowUpRight size={12} /></span>
              </section>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon: Icon, label, active = false }: { icon: typeof FileText; label: string; active?: boolean }) {
  return (
    <button className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] transition ${active ? "bg-white/[0.08] font-semibold text-white shadow-sm" : "text-slate-500 hover:bg-white/[0.04] hover:text-slate-300"}`}>
      <Icon size={16} className={active ? "text-[#a99fff]" : ""} />{label}
      {active ? <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#a99fff]" /> : null}
    </button>
  );
}

function StatusBadge({ task }: { task: ResearchTask | null }) {
  const status = task?.status;
  const config = status === "completed"
    ? { label: "研究已完成", className: "border-emerald-100 bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" }
    : status === "failed"
      ? { label: "研究未完成", className: "border-rose-100 bg-rose-50 text-rose-700", dot: "bg-rose-500" }
      : task
        ? { label: "Agent 工作中", className: "border-[#ddd6ff] bg-[#f3f0ff] text-[#6254d9]", dot: "bg-[#7165e8] animate-pulse" }
        : { label: "等待新研究", className: "border-slate-200 bg-white text-slate-500", dot: "bg-slate-300" };
  return <span className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-medium ${config.className}`}><span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />{config.label}</span>;
}

function EmptyWorkspace() {
  const capabilities = [
    { icon: Waypoints, title: "智能拆解问题", text: "自动规划研究路径，不遗漏关键维度。" },
    { icon: Globe2, title: "全网检索阅读", text: "发现高价值来源，深入阅读原始内容。" },
    { icon: ShieldCheck, title: "交叉验证生成", text: "验证关键事实，输出结构化研究报告。" },
  ];
  return (
    <div className="px-5 py-9 sm:px-8 sm:py-11">
      <div className="mx-auto max-w-xl text-center">
        <div className="empty-visual relative mx-auto h-24 w-24">
          <span className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl bg-[#f0edff] text-[#7165e8] ring-8 ring-[#faf9ff]"><FileSearch size={25} /></span>
          <span className="absolute left-0 top-2 grid h-7 w-7 place-items-center rounded-lg border border-slate-100 bg-white text-slate-400 shadow-sm"><Search size={12} /></span>
          <span className="absolute bottom-1 right-0 grid h-7 w-7 place-items-center rounded-lg border border-slate-100 bg-white text-emerald-500 shadow-sm"><CheckCircle2 size={12} /></span>
        </div>
        <h3 className="mt-4 text-base font-bold tracking-tight text-slate-800">从一个好问题开始</h3>
        <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-slate-400">DeepSift 将像研究员一样工作，把分散的信息整理成清晰、可靠、可验证的答案。</p>
      </div>
      <div className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-3">
        {capabilities.map((item, index) => (
          <div key={item.title} className="relative rounded-xl border border-slate-100 bg-slate-50/60 p-4 text-left">
            <div className="flex items-center justify-between"><item.icon size={17} className="text-[#7165e8]" /><span className="text-[9px] font-semibold text-slate-300">0{index + 1}</span></div>
            <p className="mt-3 text-xs font-semibold text-slate-700">{item.title}</p>
            <p className="mt-1 text-[11px] leading-5 text-slate-400">{item.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function InlineEmpty({ icon: Icon, text }: { icon: typeof Search; text: string }) {
  return <div className="grid min-h-32 place-items-center rounded-xl border border-dashed border-slate-200 text-center"><div><Icon className="mx-auto text-slate-300" size={20} /><p className="mt-2 text-xs text-slate-400">{text}</p></div></div>;
}
