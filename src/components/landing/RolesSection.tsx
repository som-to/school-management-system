import { Check, Lock, Shield, GraduationCap, BookOpen, Heart, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface RoleCard {
  name: string;
  icon: LucideIcon;
  highlight?: boolean;
  perms: { label: string; allowed: boolean }[];
}

const roles: RoleCard[] = [
  {
    name: "Admin",
    icon: Shield,
    highlight: true,
    perms: [
      { label: "Manage students & teachers", allowed: true },
      { label: "Configure classes & fees", allowed: true },
      { label: "Publish announcements", allowed: true },
      { label: "Full financial reports", allowed: true },
    ],
  },
  {
    name: "Teacher",
    icon: BookOpen,
    perms: [
      { label: "View class rosters", allowed: true },
      { label: "Mark attendance", allowed: true },
      { label: "Enter grades", allowed: true },
      { label: "Manage fees", allowed: false },
    ],
  },
  {
    name: "Student",
    icon: GraduationCap,
    perms: [
      { label: "View own grades & GPA", allowed: true },
      { label: "Check attendance", allowed: true },
      { label: "View own fee invoices", allowed: true },
      { label: "Edit school records", allowed: false },
    ],
  },
  {
    name: "Parent",
    icon: Heart,
    perms: [
      { label: "Track child's progress", allowed: true },
      { label: "View fee invoices", allowed: true },
      { label: "Read announcements", allowed: true },
      { label: "Administrative tools", allowed: false },
    ],
  },
];

export function RolesSection() {
  return (
    <section id="roles" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Right access for everyone</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tighter text-primary sm:text-4xl">
            Roles & Permissions
          </h2>
          <p className="mt-4 text-base text-muted">
            Every member of your school sees exactly what they need — and nothing they don't.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {roles.map((role) => (
            <div
              key={role.name}
              className={cn(
                "relative flex flex-col rounded-xl border bg-white p-6 shadow-card transition-all hover:shadow-md",
                role.highlight ? "border-2 border-gold" : "border-line",
              )}
            >
              {role.highlight && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gold px-3 py-0.5 text-[10px] font-bold uppercase tracking-label text-navy">
                  Most Powerful
                </span>
              )}
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-xl",
                    role.highlight ? "bg-gold text-navy" : "bg-navy/10 text-navy",
                  )}
                >
                  <role.icon size={22} />
                </span>
                <h3 className="text-lg font-bold text-ink">{role.name}</h3>
              </div>
              <ul className="mt-5 space-y-3">
                {role.perms.map((perm) => (
                  <li key={perm.label} className="flex items-start gap-2.5 text-sm">
                    {perm.allowed ? (
                      <Check size={17} className="mt-0.5 shrink-0 text-gold" />
                    ) : (
                      <Lock size={15} className="mt-0.5 shrink-0 text-slate-300" />
                    )}
                    <span className={perm.allowed ? "text-ink" : "text-slate-400"}>{perm.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
