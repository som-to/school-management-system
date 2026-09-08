import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TabItem {
  key: string;
  label: string;
  icon?: ReactNode;
  count?: number;
}

export function Tabs({
  tabs,
  active,
  onChange,
  className,
}: {
  tabs: TabItem[];
  active: string;
  onChange: (key: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex gap-1 overflow-x-auto border-b border-line", className)}>
      {tabs.map((tab) => {
        const isActive = tab.key === active;
        return (
          <button
            key={tab.key}
            onClick={() => onChange(tab.key)}
            className={cn(
              "relative flex items-center gap-2 whitespace-nowrap px-4 py-3 text-sm font-semibold transition-colors",
              isActive ? "text-primary" : "text-muted hover:text-ink",
            )}
          >
            {tab.icon}
            {tab.label}
            {typeof tab.count === "number" && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] font-bold",
                  isActive ? "bg-primary-light text-primary" : "bg-slate-100 text-muted",
                )}
              >
                {tab.count}
              </span>
            )}
            {/* Signature gold active stripe */}
            {isActive && (
              <span className="absolute inset-x-2 -bottom-px h-[3px] rounded-full bg-gold" />
            )}
          </button>
        );
      })}
    </div>
  );
}
