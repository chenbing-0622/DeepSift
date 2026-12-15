import { Check, FileText, Search, ShieldCheck, Waypoints } from "lucide-react";
import type { ResearchStage } from "@/types/research";

const STAGES: Array<{
  id: ResearchStage;
  label: string;
  icon: typeof Search;
}> = [
  { id: "planning", label: "规划", icon: Waypoints },
  { id: "searching", label: "检索", icon: Search },
  { id: "reading", label: "阅读", icon: FileText },
  { id: "verifying", label: "验证", icon: ShieldCheck },
  { id: "writing", label: "生成报告", icon: FileText },
];

export function StageProgress({
  stage,
  completed,
}: {
  stage: ResearchStage;
  completed: boolean;
}) {
  const activeIndex = completed
    ? STAGES.length
    : STAGES.findIndex((item) => item.id === stage);

  return (
    <div className="grid grid-cols-5 gap-2" aria-label="研究阶段">
      {STAGES.map((item, index) => {
        const done = index < activeIndex || completed;
        const active = index === activeIndex;
        const Icon = done ? Check : item.icon;

        return (
          <div key={item.id} className="relative text-center">
            {index > 0 ? (
              <span
                className={`absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2 ${
                  done ? "bg-indigo-500" : "bg-slate-200"
                }`}
              />
            ) : null}
            <span
              className={`relative mx-auto grid h-8 w-8 place-items-center rounded-full border text-sm ${
                done || active
                  ? "border-indigo-500 bg-indigo-500 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-400"
              }`}
            >
              <Icon size={15} />
            </span>
            <p className="mt-2 text-xs font-semibold text-slate-700">{item.label}</p>
            <p className={`mt-0.5 text-[11px] ${active ? "text-indigo-600" : "text-slate-400"}`}>
              {done ? "已完成" : active ? "正在进行" : "等待中"}
            </p>
          </div>
        );
      })}
    </div>
  );
}

