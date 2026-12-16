export function ProgressRing({ progress }: { progress: number }) {
  const safeProgress = Math.max(0, Math.min(100, progress));
  const radius = 39;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeProgress / 100) * circumference;

  return (
    <div className="relative grid h-[92px] w-[92px] shrink-0 place-items-center" aria-label={`研究进度 ${progress}%`}>
      <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 92 92" aria-hidden="true">
        <circle cx="46" cy="46" r={radius} fill="none" stroke="#eef0f5" strokeWidth="7" />
        <circle
          cx="46"
          cy="46"
          r={radius}
          fill="none"
          stroke="#7165e8"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <div className="text-center">
        <strong className="block text-xl font-bold tracking-[-0.04em] text-slate-800">{safeProgress}<span className="ml-0.5 text-[11px] font-semibold text-slate-400">%</span></strong>
        <span className="mt-0.5 block text-[9px] font-medium uppercase tracking-wider text-slate-400">完成</span>
      </div>
    </div>
  );
}
