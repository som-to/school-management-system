import { cn, initials } from "@/lib/utils";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

const sizeMap: Record<AvatarSize, string> = {
  xs: "h-7 w-7 text-[11px]",
  sm: "h-9 w-9 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-lg",
  xl: "h-20 w-20 text-2xl",
};

export function Avatar({
  name,
  src,
  size = "md",
  color,
  className,
  ring = false,
}: {
  name: string;
  src?: string | null;
  size?: AvatarSize;
  /** Explicit background colour; defaults to the gold brand tone. */
  color?: string;
  className?: string;
  ring?: boolean;
}) {
  const base = cn(
    "inline-flex shrink-0 items-center justify-center rounded-full font-bold uppercase",
    sizeMap[size],
    ring && "ring-2 ring-white",
    className,
  );

  if (src) {
    return <img src={src} alt={name} className={cn(base, "object-cover")} />;
  }

  const bg = color ?? "#F0A500";
  const textColor = color ? "#FFFFFF" : "#0A3D7A";
  return (
    <span className={base} style={{ backgroundColor: bg, color: textColor }} aria-hidden="true">
      {initials(name)}
    </span>
  );
}
