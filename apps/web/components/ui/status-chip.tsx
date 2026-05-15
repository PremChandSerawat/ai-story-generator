type GenerationStatus = "complete" | "active" | "queued" | "blocked";

const statusStyles: Record<GenerationStatus | "neutral", string> = {
  complete: "border-emerald-300/30 bg-emerald-300/12 text-emerald-100",
  active: "border-[#52d6be]/40 bg-[#52d6be]/14 text-[#d7fff7]",
  queued: "border-white/12 bg-white/7 text-white/62",
  blocked: "border-[#ff704d]/42 bg-[#ff704d]/14 text-[#ffd9ce]",
  neutral: "border-[#f5bc4b]/34 bg-[#f5bc4b]/12 text-[#ffe7ae]",
};

type StatusChipProps = {
  children: React.ReactNode;
  status?: GenerationStatus | "neutral";
};

export function StatusChip({ children, status = "neutral" }: StatusChipProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold leading-none ${statusStyles[status]}`}
    >
      {children}
    </span>
  );
}
