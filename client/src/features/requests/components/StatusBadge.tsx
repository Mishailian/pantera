import type { StatusMeta } from "../api/request-catalog.api";

interface StatusBadgeProps {
  code: string;
  metadata?: StatusMeta;
}

const TONE_CLASSES: Record<string, string> = {
  blue: "border-blue-200 bg-blue-50 text-blue-700",
  green: "border-emerald-200 bg-emerald-50 text-emerald-700",
  emerald: "border-emerald-200 bg-emerald-50 text-emerald-700",
  yellow: "border-amber-200 bg-amber-50 text-amber-700",
  amber: "border-amber-200 bg-amber-50 text-amber-700",
  red: "border-rose-200 bg-rose-50 text-rose-700",
  rose: "border-rose-200 bg-rose-50 text-rose-700",
  purple: "border-violet-200 bg-violet-50 text-violet-700",
  violet: "border-violet-200 bg-violet-50 text-violet-700",
  gray: "border-slate-200 bg-slate-50 text-slate-600",
  slate: "border-slate-200 bg-slate-50 text-slate-600",
  orange: "border-orange-200 bg-orange-50 text-orange-700",
  cyan: "border-cyan-200 bg-cyan-50 text-cyan-700",
};

export function StatusBadge({ code, metadata }: StatusBadgeProps) {
  const label = metadata?.label?.trim() || code;
  const tone = metadata?.tone || "gray";

  return (
    <span
      title={code}
      className={`inline-flex max-w-full items-center rounded-full border px-3 py-1.5 text-xs font-bold ${
        TONE_CLASSES[tone] ?? TONE_CLASSES.gray
      }`}
    >
      <span className="truncate">{label}</span>
    </span>
  );
}
