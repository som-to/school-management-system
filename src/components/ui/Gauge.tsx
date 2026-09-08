import { clamp } from "@/lib/utils";

/** Circular percentage gauge — navy track, value-coloured arc. */
export function Gauge({
  value,
  size = 120,
  stroke = 10,
  label,
  color,
}: {
  value: number;
  size?: number;
  stroke?: number;
  label?: string;
  color?: string;
}) {
  const pct = clamp(value, 0, 100);
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  const arcColor = color ?? (pct >= 75 ? "#16A34A" : pct >= 50 ? "#F0A500" : "#DC2626");

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#E2E8F0" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={arcColor}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-xl font-bold text-ink">{Math.round(pct)}%</span>
        {label && <span className="text-[11px] font-medium text-muted">{label}</span>}
      </div>
    </div>
  );
}
