import { cn } from "@/lib/utils";

export interface StrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  color: string;
}

/** Lightweight heuristic password strength scorer (0–4). */
export function scorePassword(password: string): StrengthResult {
  if (!password) return { score: 0, label: "", color: "#E2E8F0" };
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  const clamped = Math.min(score, 4) as StrengthResult["score"];
  const meta: Record<number, { label: string; color: string }> = {
    0: { label: "Too weak", color: "#DC2626" },
    1: { label: "Weak", color: "#DC2626" },
    2: { label: "Fair", color: "#D97706" },
    3: { label: "Good", color: "#F0A500" },
    4: { label: "Strong", color: "#16A34A" },
  };
  return { score: clamped, label: meta[clamped].label, color: meta[clamped].color };
}

export function PasswordStrength({ password }: { password: string }) {
  const { score, label, color } = scorePassword(password);
  if (!password) return null;
  return (
    <div className="mt-1.5 space-y-1">
      <div className="flex gap-1.5">
        {[1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={cn("h-1.5 flex-1 rounded-full transition-colors")}
            style={{ backgroundColor: i <= score ? color : "#E2E8F0" }}
          />
        ))}
      </div>
      <p className="text-[12px] font-medium" style={{ color }}>
        {label}
      </p>
    </div>
  );
}
