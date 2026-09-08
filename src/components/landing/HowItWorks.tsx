import { UserPlus, CalendarCog, Users, Rocket, type LucideIcon } from "lucide-react";

const steps: { n: string; icon: LucideIcon; title: string; desc: string }[] = [
  { n: "01", icon: UserPlus, title: "Register & Verify", desc: "Create your institution account and verify your email in minutes." },
  { n: "02", icon: CalendarCog, title: "Set Up Classes", desc: "Configure your academic year, classes, and sections." },
  { n: "03", icon: Users, title: "Add Students & Teachers", desc: "Import in bulk or create detailed profiles one by one." },
  { n: "04", icon: Rocket, title: "Start Managing", desc: "Track attendance, grades, and fees in real time." },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative overflow-hidden bg-navy py-20 sm:py-24">
      <div className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Get started in minutes</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tighter text-white sm:text-4xl">
            From sign-up to running your school
          </h2>
          <p className="mt-4 text-base text-white/70">
            Four simple steps stand between you and a fully digital campus.
          </p>
        </div>

        <div className="relative mt-16 grid gap-10 md:grid-cols-4">
          {/* gold dashed connector */}
          <div
            className="absolute left-0 right-0 top-7 hidden border-t-2 border-dashed border-gold/50 md:block"
            style={{ marginLeft: "12%", marginRight: "12%" }}
          />
          {steps.map((step) => (
            <div key={step.n} className="relative flex flex-col items-center text-center">
              <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur">
                <step.icon size={24} className="text-gold" />
              </div>
              <span className="mt-4 text-3xl font-extrabold text-gold">{step.n}</span>
              <h3 className="mt-1 text-lg font-semibold text-white">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-white/65">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
