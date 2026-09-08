import { clamp } from "@/lib/utils";

export function ProgressBar({
  value,
  max = 100,
  color = "#F0A500",
  showLabel = false,
  label,
  height = 8,
}: {
  value: number;
  max?: number;
  color?: string;
  showLabel?: boolean;
  label?: string;
  height?: number;
}) {
  const pct = max > 0 ? clamp((value / max) * 100, 0, 100) : 0;
  return (
    <div className="w-full">
      {(showLabel || label) && (
        <div className="mb-1 flex items-center justify-between text-[12px]">
          <span className="font-medium text-muted">{label}</span>
          <span className="font-semibold text-ink">
            {value}
            <span className="text-muted">/{max}</span>
          </span>
        </div>
      )}
      <div className="w-full overflow-hidden rounded-full bg-slate-200" style={{ height }}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
