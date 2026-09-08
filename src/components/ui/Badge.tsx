import type { ReactNode } from "react";
import { cn, humanize } from "@/lib/utils";

export type BadgeTone =
  | "neutral"
  | "primary"
  | "navy"
  | "gold"
  | "success"
  | "warning"
  | "error"
  | "info";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-slate-100 text-slate-600",
  primary: "bg-primary-light text-primary",
  info: "bg-primary-light text-primary",
  navy: "bg-navy/10 text-navy",
  gold: "bg-gold-tint text-gold-dark",
  success: "bg-green-50 text-success",
  warning: "bg-amber-50 text-warning",
  error: "bg-red-50 text-error",
};

export function Badge({
  tone = "neutral",
  children,
  className,
  dot = false,
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span className={cn("badge", tones[tone], className)}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

// ---------------------------------------------------------------------------
// The single source of truth for status/type/role colours across the app.
// ---------------------------------------------------------------------------

const STATUS_TONES: Record<string, BadgeTone> = {
  active: "success",
  published: "success",
  paid: "success",
  inactive: "neutral",
  archived: "neutral",
  waived: "neutral",
  draft: "neutral",
  graduated: "navy",
  on_leave: "warning",
  partial: "info",
  pending: "gold",
  suspended: "error",
  overdue: "error",
};

const PRIORITY_TONES: Record<string, BadgeTone> = {
  urgent: "error",
  high: "warning",
  medium: "gold",
  low: "neutral",
};

const TYPE_TONES: Record<string, BadgeTone> = {
  general: "gold",
  academic: "primary",
  emergency: "error",
  event: "navy",
  holiday: "success",
};

const ROLE_TONES: Record<string, BadgeTone> = {
  admin: "gold",
  teacher: "primary",
  student: "navy",
  parent: "neutral",
};

const ATTENDANCE_TONES: Record<string, BadgeTone> = {
  present: "success",
  absent: "error",
  late: "warning",
  excused: "primary",
  half_day: "gold",
};

export const StatusBadge = ({ status, dot = true }: { status: string; dot?: boolean }) => (
  <Badge tone={STATUS_TONES[status] ?? "neutral"} dot={dot}>
    {humanize(status)}
  </Badge>
);

export const PriorityBadge = ({ priority }: { priority: string }) => (
  <Badge tone={PRIORITY_TONES[priority] ?? "neutral"}>{humanize(priority)}</Badge>
);

export const TypeBadge = ({ type }: { type: string }) => (
  <Badge tone={TYPE_TONES[type] ?? "neutral"}>{humanize(type)}</Badge>
);

export const RoleBadge = ({ role }: { role: string }) => (
  <Badge tone={ROLE_TONES[role] ?? "neutral"}>{humanize(role)}</Badge>
);

export const AttendanceBadge = ({ status }: { status: string }) => (
  <Badge tone={ATTENDANCE_TONES[status] ?? "neutral"} dot>
    {humanize(status)}
  </Badge>
);
