import { CalendarDays, Star } from "lucide-react";
import { Card, TypeBadge, PriorityBadge } from "@/components/ui";

const samples = [
  {
    type: "emergency",
    priority: "urgent",
    important: true,
    title: "Early Closure — Heavy Rainfall Warning",
    excerpt:
      "Following the regional weather advisory, the school will close at 12:00 PM today. Buses will run on the early schedule.",
    date: "24 Jun 2026",
  },
  {
    type: "academic",
    priority: "high",
    important: false,
    title: "First Term Examination Timetable Released",
    excerpt:
      "The JSS and SSS examination timetable for Term 1 2026 is now available. Review subject dates with your class teacher.",
    date: "21 Jun 2026",
  },
  {
    type: "general",
    priority: "medium",
    important: false,
    title: "PTA General Meeting — Saturday 28 June",
    excerpt:
      "All parents and guardians are invited to the termly PTA meeting in the main hall at 10:00 AM. Refreshments provided.",
    date: "19 Jun 2026",
  },
];

export function AnnouncementsPreview() {
  return (
    <section id="announcements" className="bg-canvas py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Stay in the loop</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tighter text-primary sm:text-4xl">
            Announcements that reach everyone
          </h2>
          <p className="mt-4 text-base text-muted">
            Broadcast updates to students, teachers, and parents — colour-coded by type and priority.
          </p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {samples.map((a) => (
            <Card key={a.title} className="flex flex-col p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TypeBadge type={a.type} />
                  <PriorityBadge priority={a.priority} />
                </div>
                {a.important && <Star size={16} className="fill-gold text-gold" />}
              </div>
              <h3 className="mt-3 text-base font-semibold text-ink">{a.title}</h3>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">{a.excerpt}</p>
              <div className="mt-4 flex items-center gap-1.5 text-[12px] text-muted">
                <CalendarDays size={14} />
                {a.date}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
