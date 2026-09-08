import { Link } from "react-router-dom";
import { ArrowRight, PlayCircle, TrendingUp, Users, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui";

function HeroMockup() {
  return (
    <div className="relative mx-auto w-full max-w-md animate-float lg:max-w-lg">
      {/* Main dashboard card */}
      <div className="rounded-2xl border border-white/20 bg-white/95 p-5 shadow-2xl backdrop-blur">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-label text-gold">Overview</p>
            <h4 className="text-base font-bold text-navy">Spring Term Dashboard</h4>
          </div>
          <span className="rounded-lg bg-primary-light px-2 py-1 text-[11px] font-bold text-primary">
            Live
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-primary p-3 text-white">
            <Users size={18} className="opacity-80" />
            <p className="mt-2 text-xl font-bold">1,284</p>
            <p className="text-[11px] text-white/80">Students</p>
          </div>
          <div className="rounded-xl bg-gold p-3 text-navy">
            <TrendingUp size={18} className="opacity-80" />
            <p className="mt-2 text-xl font-bold">96.4%</p>
            <p className="text-[11px] text-navy/70">Attendance</p>
          </div>
        </div>

        {/* mini bar chart */}
        <div className="mt-4 rounded-xl border border-line p-3">
          <p className="mb-2 text-[11px] font-semibold text-muted">Weekly Attendance</p>
          <div className="flex h-20 items-end gap-2">
            {[60, 80, 55, 90, 72, 85, 68].map((h, i) => (
              <div key={i} className="flex-1 rounded-t bg-gradient-to-t from-primary to-primary-light" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
      </div>

      {/* floating fee card */}
      <div className="absolute -left-6 bottom-8 hidden w-44 rounded-xl border border-white/20 bg-white p-3 shadow-xl sm:block">
        <p className="text-[11px] font-semibold text-muted">Fees Collected</p>
        <p className="text-lg font-bold text-success">₦18.4M</p>
        <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-200">
          <div className="h-full w-4/5 rounded-full bg-success" />
        </div>
      </div>

      {/* floating grade chip */}
      <div className="absolute -right-4 -top-5 hidden items-center gap-2 rounded-xl border border-white/20 bg-white px-3 py-2 shadow-xl sm:flex">
        <CheckCircle2 size={18} className="text-success" />
        <div>
          <p className="text-[11px] font-semibold text-ink">Grades posted</p>
          <p className="text-[10px] text-muted">JSS 2A · Mathematics</p>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-hero-gradient">
      {/* grid lines */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.15]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage: "radial-gradient(ellipse at center, black 40%, transparent 75%)",
        }}
      />
      {/* glow blobs */}
      <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-gold/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-primary/30 blur-3xl" />
      {/* particles */}
      {[
        { top: "20%", left: "12%", d: "0s" },
        { top: "65%", left: "8%", d: "1.2s" },
        { top: "30%", left: "48%", d: "0.6s" },
        { top: "78%", left: "40%", d: "1.8s" },
      ].map((p, i) => (
        <span
          key={i}
          className="pointer-events-none absolute h-2 w-2 animate-float rounded-full bg-gold/70"
          style={{ top: p.top, left: p.left, animationDelay: p.d }}
        />
      ))}

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-28">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[12px] font-semibold text-white backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            Trusted by 2,000+ institutions
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tightest text-white sm:text-5xl lg:text-[56px]">
            Manage Your School{" "}
            <span className="relative whitespace-nowrap text-gold">
              Smarter
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 12" fill="none" preserveAspectRatio="none">
                <path d="M2 9C50 3 150 3 198 9" stroke="#F0A500" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/80">
            The all-in-one platform for student records, attendance, grades, fees, and communication —
            built for modern educational institutions.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/register">
              <Button variant="gold" size="lg" rightIcon={<ArrowRight size={18} />} className="shadow-gold">
                Get Started Free
              </Button>
            </Link>
            <a href="#how-it-works">
              <Button
                variant="outline"
                size="lg"
                leftIcon={<PlayCircle size={18} />}
                className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
              >
                See How It Works
              </Button>
            </a>
          </div>
          <div className="mt-8 flex items-center gap-6 text-[13px] text-white/70">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={16} className="text-gold" /> No credit card required
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={16} className="text-gold" /> Free for 30 days
            </span>
          </div>
        </div>

        <HeroMockup />
      </div>
    </section>
  );
}
