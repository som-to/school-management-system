import { Link } from "react-router-dom";
import {
  GraduationCap,
  Users,
  CalendarDays,
  Wallet,
  UserPlus,
  ClipboardCheck,
  Megaphone,
  BarChart3,
  ArrowRight,
  Receipt,
} from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { AttendanceBarChart } from "@/components/dashboard/AttendanceBarChart";
import { FeeDonutChart } from "@/components/dashboard/FeeDonutChart";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  ErrorState,
  SkeletonStat,
  TypeBadge,
} from "@/components/ui";
import { dashboardService } from "@/services/dashboardService";
import { announcementService } from "@/services/announcementService";
import { useAuth } from "@/context/AuthContext";
import { useAsync } from "@/lib/hooks";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function QuickAction({ icon, label, to }: { icon: React.ReactNode; label: string; to: string }) {
  return (
    <Link to={to}>
      <Button variant="outline" leftIcon={icon} className="w-full justify-start sm:w-auto">
        {label}
      </Button>
    </Link>
  );
}

export default function DashboardOverview() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const isStaff = isAdmin || user?.role === "teacher";

  const { data, loading, error, reload } = useAsync(() => dashboardService.overview(), []);
  const { data: announcements } = useAsync(
    () => announcementService.list({ limit: 3, status: "published" }),
    [],
  );

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-2xl font-bold tracking-tighter text-ink">
            {greeting()}, {user?.firstName} 👋
          </h2>
          <p className="mt-1 text-sm text-muted">
            Here's what's happening at your school today — {formatDate(new Date())}.
          </p>
        </div>
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-2">
        {isAdmin && <QuickAction icon={<UserPlus size={18} />} label="Add Student" to="/students?new=1" />}
        {isAdmin && <QuickAction icon={<Users size={18} />} label="Add Teacher" to="/teachers?new=1" />}
        {isStaff && (
          <QuickAction icon={<ClipboardCheck size={18} />} label="Mark Attendance" to="/attendance" />
        )}
        <QuickAction icon={<Megaphone size={18} />} label="Announcements" to="/announcements" />
      </div>

      {error ? (
        <Card>
          <ErrorState message={error} onRetry={reload} title="Couldn't load dashboard" />
        </Card>
      ) : (
        <>
          {/* Stats */}
          {isStaff && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {loading || !data ? (
                Array.from({ length: 4 }).map((_, i) => <SkeletonStat key={i} />)
              ) : (
                <>
                  <StatCard
                    variant="primary"
                    icon={GraduationCap}
                    value={formatNumber(data.totalStudents)}
                    label="Total Students"
                  />
                  <StatCard
                    variant="gold"
                    icon={Users}
                    value={formatNumber(data.totalTeachers)}
                    label="Total Teachers"
                  />
                  <StatCard
                    variant="navy"
                    icon={CalendarDays}
                    value={formatNumber(data.activeClasses)}
                    label="Active Classes"
                  />
                  {isAdmin && (
                    <StatCard
                      variant="white"
                      icon={Wallet}
                      value={formatCurrency(data.feesCollected ?? 0)}
                      label="Fees Collected"
                      sub="This academic term"
                    />
                  )}
                </>
              )}
            </div>
          )}

          {/* Charts */}
          {isStaff && data && (
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader title="Attendance Overview" subtitle="Present / Late / Absent by week" />
                <CardBody>
                  {data.attendanceWeekly?.length ? (
                    <AttendanceBarChart data={data.attendanceWeekly} />
                  ) : (
                    <EmptyState icon={<BarChart3 size={26} />} title="No attendance data yet" />
                  )}
                </CardBody>
              </Card>

              {isAdmin && data.feeBreakdown && (
                <Card>
                  <CardHeader title="Fee Collection Summary" subtitle="Collected vs Pending vs Overdue" />
                  <CardBody>
                    <FeeDonutChart data={data.feeBreakdown} />
                  </CardBody>
                </Card>
              )}
            </div>
          )}

          {/* Student / parent quick links */}
          {!isStaff && (
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { label: "My Grades", icon: BarChart3, to: "/grades", tone: "bg-primary-light text-primary" },
                { label: "My Fees", icon: Receipt, to: "/fees", tone: "bg-gold-tint text-gold-dark" },
                { label: "Announcements", icon: Megaphone, to: "/announcements", tone: "bg-navy/10 text-navy" },
              ].map((q) => (
                <Link key={q.label} to={q.to}>
                  <Card interactive className="flex items-center gap-4 p-5">
                    <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${q.tone}`}>
                      <q.icon size={24} />
                    </span>
                    <div>
                      <p className="font-semibold text-ink">{q.label}</p>
                      <p className="text-[13px] text-muted">View details</p>
                    </div>
                    <ArrowRight size={18} className="ml-auto text-muted" />
                  </Card>
                </Link>
              ))}
            </div>
          )}

          {/* Recent announcements */}
          <Card>
            <CardHeader
              title="Recent Announcements"
              action={
                <Link to="/announcements" className="text-[13px] font-semibold text-primary hover:underline">
                  View All
                </Link>
              }
            />
            {announcements && announcements.items.length > 0 ? (
              <ul className="divide-y divide-line">
                {announcements.items.map((a) => (
                  <li
                    key={a.id}
                    className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-canvas"
                  >
                    <TypeBadge type={a.type} />
                    <span className="flex-1 truncate text-sm font-medium text-ink">{a.title}</span>
                    <span className="hidden text-[12px] text-muted sm:block">
                      {formatDate(a.publishedAt ?? a.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={<Megaphone size={26} />}
                title="No announcements yet"
                description="Published announcements will appear here."
              />
            )}
          </Card>
        </>
      )}
    </div>
  );
}
