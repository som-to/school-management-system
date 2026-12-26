import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { DashboardStats } from "@/types";
import { formatCurrency } from "@/lib/utils";

const COLORS = { collected: "#16A34A", pending: "#F0A500", overdue: "#DC2626" };

export function FeeDonutChart({ data }: { data: NonNullable<DashboardStats["feeBreakdown"]> }) {
  const slices = [
    { name: "Collected", value: data.collected, color: COLORS.collected },
    { name: "Pending", value: data.pending, color: COLORS.pending },
    { name: "Overdue", value: data.overdue, color: COLORS.overdue },
  ];
  const total = slices.reduce((sum, s) => sum + s.value, 0);

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-around">
      <div className="relative">
        <ResponsiveContainer width={200} height={200}>
          <PieChart>
            <Pie
              data={slices}
              dataKey="value"
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={88}
              paddingAngle={2}
              startAngle={90}
              endAngle={-270}
            >
              {slices.map((s) => (
                <Cell key={s.name} fill={s.color} stroke="none" />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number) => formatCurrency(value)}
              contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontSize: 13 }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[11px] font-medium text-muted">Total</span>
          <span className="text-lg font-bold text-ink">{formatCurrency(total)}</span>
        </div>
      </div>

      <ul className="space-y-3">
        {slices.map((s) => (
          <li key={s.name} className="flex items-center gap-3">
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: s.color }} />
            <div>
              <p className="text-[13px] font-medium text-muted">{s.name}</p>
              <p className="text-sm font-bold text-ink">{formatCurrency(s.value)}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
