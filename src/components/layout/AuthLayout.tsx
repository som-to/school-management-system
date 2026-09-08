import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Check, Quote } from "lucide-react";
import { Logo } from "./Logo";

const bullets = [
  "Student, teacher & class records in one place",
  "Attendance, grades & fees — fully automated",
  "Role-based access for staff, students & parents",
];

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-white">
      {/* Branded panel */}
      <aside className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-navy-gradient p-12 lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
        <div className="pointer-events-none absolute -right-16 top-24 h-64 w-64 rounded-full bg-gold/20 blur-3xl" />

        <Link to="/" className="relative">
          <Logo theme="light" size={40} />
        </Link>

        <div className="relative">
          <h2 className="max-w-md text-4xl font-extrabold leading-tight tracking-tighter text-white">
            Run your entire school from one dashboard.
          </h2>
          <ul className="mt-8 space-y-4">
            {bullets.map((b) => (
              <li key={b} className="flex items-center gap-3 text-white/85">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold text-navy">
                  <Check size={14} strokeWidth={3} />
                </span>
                {b}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
          <Quote size={22} className="text-gold" />
          <p className="mt-2 text-sm leading-relaxed text-white/90">
            "SchoolSync replaced five separate tools. Our staff finally have one place for everything —
            and parents love the transparency."
          </p>
          <p className="mt-3 text-[13px] font-semibold text-white">
            Mrs. Adaeze Okonkwo
            <span className="font-normal text-white/60"> · Principal, Bright Future Academy</span>
          </p>
        </div>
      </aside>

      {/* Form panel */}
      <main className="flex w-full flex-col lg:w-1/2">
        <div className="flex items-center justify-between p-6">
          <Link to="/" className="lg:hidden">
            <Logo theme="dark" />
          </Link>
          <Link
            to="/"
            className="ml-auto flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft size={16} /> Back to home
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 pb-12">
          <div className="w-full max-w-md">
            <h1 className="text-2xl font-bold tracking-tighter text-ink sm:text-3xl">{title}</h1>
            {subtitle && <p className="mt-2 text-[15px] text-muted">{subtitle}</p>}
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
