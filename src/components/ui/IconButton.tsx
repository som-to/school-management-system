import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Tooltip } from "./Tooltip";

type IconButtonTone = "default" | "primary" | "danger" | "gold";

const tones: Record<IconButtonTone, string> = {
  default: "text-muted hover:bg-canvas hover:text-ink",
  primary: "text-muted hover:bg-primary-light hover:text-primary",
  danger: "text-muted hover:bg-red-50 hover:text-error",
  gold: "text-muted hover:bg-gold-tint hover:text-gold-dark",
};

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  label: string;
  tone?: IconButtonTone;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, label, tone = "default", className, ...props },
  ref,
) {
  return (
    <Tooltip content={label}>
      <button
        ref={ref}
        type="button"
        aria-label={label}
        className={cn(
          "flex h-8 w-8 items-center justify-center rounded-lg transition-colors focus-ring",
          tones[tone],
          className,
        )}
        {...props}
      >
        {icon}
      </button>
    </Tooltip>
  );
});
