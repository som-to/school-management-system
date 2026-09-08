import { cn } from "@/lib/utils";

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#0A3D7A" />
      <path d="M32 14L52 24L32 34L12 24L32 14Z" fill="#1877F2" />
      <path d="M32 14L52 24L32 34L12 24L32 14Z" stroke="#FFC947" strokeWidth="2" strokeLinejoin="round" />
      <path
        d="M20 28V38C20 38 24 44 32 44C40 44 44 38 44 38V28"
        stroke="#F0A500"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="52" y1="24" x2="52" y2="36" stroke="#F0A500" strokeWidth="3" strokeLinecap="round" />
      <circle cx="52" cy="38" r="2.5" fill="#F0A500" />
    </svg>
  );
}

export function Logo({
  theme = "dark",
  size = 36,
  className,
  showWordmark = true,
}: {
  /** "dark" => navy wordmark (light bg). "light" => white wordmark (dark bg). */
  theme?: "dark" | "light";
  size?: number;
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark size={size} />
      {showWordmark && (
        <span
          className={cn(
            "text-[19px] font-extrabold tracking-tighter",
            theme === "light" ? "text-white" : "text-navy",
          )}
        >
          School<span className="text-gold">Sync</span>
        </span>
      )}
    </span>
  );
}
