import { Check, FileText, LoaderCircle, Search, ShieldCheck, Waypoints } from "lucide-react";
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
    <div className="scrollbar-thin overflow-x-auto pb-1" aria-label="研究阶段">
      <div className="grid min-w-[480px] grid-cols-5 gap-2">
        {STAGES.map((item, index) => {
          const done = index < activeIndex || completed;
          const active = index === activeIndex;
          const Icon = done ? Check : active ? LoaderCircle : item.icon;

          return (
            <div key={item.id} className="relative text-center">
              {index > 0 ? (
                <span className={`absolute right-1/2 top-[17px] h-px w-full ${done ? "bg-[#a99fff]" : "bg-slate-200"}`} />
              ) : null}
              <span
                className={`relative mx-auto grid h-9 w-9 place-items-center rounded-xl border transition-all duration-300 ${
                  done
                    ? "border-[#7165e8] bg-[#7165e8] text-white shadow-[0_4px_12px_rgba(113,101,232,0.2)]"
                    : active
                      ? "border-[#b7acf8] bg-white text-[#7165e8] shadow-[0_0_0_4px_rgba(113,101,232,0.08)]"
                      : "border-slate-200 bg-white text-slate-300"
                }`}
              >
                <Icon size={15} className={active ? "animate-spin" : ""} />
              </span>
              <p className={`mt-2 text-xs font-semibold ${done || active ? "text-slate-700" : "text-slate-400"}`}>{item.label}</p>
              <p className={`mt-0.5 text-[10px] ${active ? "text-[#7165e8]" : "text-slate-400"}`}>
                {done ? "已完成" : active ? "正在进行" : "等待中"}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
