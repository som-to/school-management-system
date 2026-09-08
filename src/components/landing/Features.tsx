import {
  GraduationCap,
  Users,
  CalendarDays,
  ClipboardCheck,
  BarChart3,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Card } from "@/components/ui";

const features: { icon: LucideIcon; title: string; desc: string }[] = [
  {
    icon: GraduationCap,
    title: "Student Management",
    desc: "Admissions, profiles, parent info, and medical records — every student detail in one secure place.",
  },
  {
    icon: Users,
    title: "Teacher Management",
    desc: "Staff records, designations, qualifications, and payroll information kept organised and accessible.",
  },
  {
    icon: CalendarDays,
    title: "Class & Timetable",
    desc: "Class setup, academic years, and live capacity tracking so no classroom is ever over-enrolled.",
  },
  {
    icon: ClipboardCheck,
    title: "Attendance Tracking",
    desc: "Daily marking, bulk entry, and instant percentage summaries for students, classes, and terms.",
  },
  {
    icon: BarChart3,
    title: "Grades & GPA",
    desc: "Auto-calculated grades, GPA, and exam records with a transparent A+ to F grading scale.",
  },
  {
    icon: Wallet,
    title: "Fee Management",
    desc: "Invoicing, payments, receipts, and overdue tracking — keep school finances clear and current.",
  },
];

export function Features() {
  return (
    <section id="features" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Built for institutions</p>
          <h2 className="gold-stripe-center relative mx-auto mt-2 inline-block text-3xl font-bold tracking-tighter text-primary sm:text-4xl">
            Everything Your School Needs
          </h2>
          <p className="mt-8 text-base text-muted">
            One connected platform that replaces the spreadsheets, paper registers, and disconnected
            tools your school relies on today.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, desc }) => (
            <Card key={title} interactive className="p-6">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold-tint text-gold-dark transition-colors group-hover:bg-gold group-hover:text-white">
                <Icon size={24} />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-ink">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{desc}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
