import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  actions,
  className,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center", className)}>
      <div>
        <h2 className="relative inline-block text-2xl font-bold tracking-tighter text-ink">
          {title}
          <span className="absolute -bottom-1.5 left-0 h-[3px] w-10 rounded-full bg-gold" />
        </h2>
        {description && <p className="mt-3 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
