import { Card, CardHeader } from "@/components/ui";
import { GRADING_SCALE } from "@/lib/constants";

export function GradingScaleCard() {
  return (
    <Card>
      <CardHeader title="Grading Scale" subtitle="How percentages map to grades" />
      <ul className="divide-y divide-line">
        {GRADING_SCALE.map((g, i) => {
          const max = i === 0 ? 100 : GRADING_SCALE[i - 1].min - 1;
          return (
            <li key={g.grade} className="flex items-center gap-3 px-5 py-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg text-[13px] font-bold text-white" style={{ backgroundColor: g.color }}>
                {g.grade}
              </span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-ink">{g.label}</p>
                <p className="text-[12px] text-muted">
                  {g.min}–{max}%
                </p>
              </div>
              <span className="font-mono text-[13px] font-semibold text-ink">{g.point.toFixed(1)}</span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
