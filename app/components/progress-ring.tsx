export function ProgressRing({ progress }: { progress: number }) {
  const degrees = Math.max(0, Math.min(100, progress)) * 3.6;

  return (
    <div
      className="relative grid h-24 w-24 shrink-0 place-items-center rounded-full"
      style={{
        background: `conic-gradient(#5b5ce8 ${degrees}deg, #e7eaf1 ${degrees}deg)`,
      }}
      aria-label={`研究进度 ${progress}%`}
    >
      <div className="grid h-[74px] w-[74px] place-items-center rounded-full bg-white">
        <strong className="text-xl tracking-tight text-slate-900">{progress}%</strong>
      </div>
    </div>
  );
}

