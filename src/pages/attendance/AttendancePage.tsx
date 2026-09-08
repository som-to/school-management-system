import { useState } from "react";
import { CalendarCheck, History, PieChart } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Tabs } from "@/components/ui";
import { MarkAttendance } from "@/components/attendance/MarkAttendance";
import { AttendanceHistory } from "@/components/attendance/AttendanceHistory";
import { AttendanceSummaryView } from "@/components/attendance/AttendanceSummaryView";
import { useAuth } from "@/context/AuthContext";

export default function AttendancePage() {
  const { hasRole } = useAuth();
  const canMark = hasRole("admin", "teacher");
  const [tab, setTab] = useState(canMark ? "mark" : "summary");

  const tabs = [
    ...(canMark ? [{ key: "mark", label: "Mark Attendance", icon: <CalendarCheck size={16} /> }] : []),
    { key: "history", label: "History", icon: <History size={16} /> },
    { key: "summary", label: "Summary", icon: <PieChart size={16} /> },
  ];

  return (
    <div>
      <PageHeader title="Attendance" description="Mark daily attendance, review history, and track summaries." />
      <Tabs tabs={tabs} active={tab} onChange={setTab} className="mb-6" />
      {tab === "mark" && canMark && <MarkAttendance />}
      {tab === "history" && <AttendanceHistory />}
      {tab === "summary" && <AttendanceSummaryView />}
    </div>
  );
}
