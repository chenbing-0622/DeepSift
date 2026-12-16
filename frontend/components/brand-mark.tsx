export function BrandMark() {
  return (
    <div aria-hidden="true" className="relative grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.06] shadow-sm">
      <div className="grid rotate-45 grid-cols-2 gap-[3px]">
        <span className="h-2.5 w-2.5 rounded-[3px] bg-[#a99fff]" />
        <span className="h-2.5 w-2.5 rounded-[3px] bg-[#7165e8]" />
        <span className="h-2.5 w-2.5 rounded-[3px] bg-[#7165e8]" />
        <span className="h-2.5 w-2.5 rounded-[3px] bg-white" />
      </div>
    </div>
  );
}
