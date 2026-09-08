import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type StatVariant = "primary" | "gold" | "navy" | "white";

const styles: Record<StatVariant, { card: string; label: string; icon: string; value?: string }> = {
  primary: { card: "bg-primary text-white", label: "text-white/75", icon: "bg-white/15 text-white" },
  gold: { card: "bg-gold text-navy", label: "text-navy/70", icon: "bg-navy/10 text-navy" },
  navy: { card: "bg-navy text-white", label: "text-white/70", icon: "bg-white/10 text-gold" },
  white: { card: "bg-white text-ink border border-line", label: "text-muted", icon: "bg-primary-light text-primary", value: "text-success" },
};

export function StatCard({
  label,
  value,
  icon: Icon,
  variant = "white",
  sub,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  variant?: StatVariant;
  sub?: string;
}) {
  const s = styles[variant];
  return (
    <div className={cn("rounded-xl p-5 shadow-md", s.card)}>
      <div className="flex items-start justify-between">
        <span className={cn("flex h-11 w-11 items-center justify-center rounded-xl", s.icon)}>
          <Icon size={22} />
        </span>
      </div>
      <p className={cn("mt-4 text-3xl font-extrabold tracking-tight", s.value)}>{value}</p>
      <p className={cn("mt-1 text-[13px] font-medium", s.label)}>{label}</p>
      {sub && <p className={cn("mt-0.5 text-[12px]", s.label)}>{sub}</p>}
    </div>
  );
}
