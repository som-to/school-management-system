import { useState } from "react";
import { UserSearch } from "lucide-react";
import { Card, EmptyState, Gauge, ProgressBar, Select } from "@/components/ui";
import { classService } from "@/services/classService";
import { studentService } from "@/services/studentService";
import { attendanceService } from "@/services/attendanceService";
import { useAsync } from "@/lib/hooks";

function Pill({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-xl border border-line bg-white p-4 text-center">
      <p className="text-2xl font-extrabold" style={{ color }}>
        {value}
      </p>
      <p className="mt-0.5 text-[12px] font-medium text-muted">{label}</p>
    </div>
  );
}

export function AttendanceSummaryView() {
  const [classId, setClassId] = useState("");
  const [studentId, setStudentId] = useState("");

  const { data: classData } = useAsync(() => classService.all(), []);
  const classes = classData ?? [];

  const { data: students } = useAsync(async () => (classId ? studentService.byClass(classId) : []), [classId]);
  const { data: summary, loading } = useAsync(
    async () => (studentId ? attendanceService.summary(studentId) : null),
    [studentId],
  );

  return (
    <div className="space-y-5">
      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Select
            label="Class"
            placeholder="Select class"
            options={classes.map((c) => ({ value: c.id, label: c.name }))}
            value={classId}
            onChange={(e) => {
              setClassId(e.target.value);
              setStudentId("");
            }}
            containerClassName="sm:w-56"
          />
          <Select
            label="Student"
            placeholder={classId ? "Select student" : "Select a class first"}
            options={(students ?? []).map((s) => ({ value: s.id, label: `${s.firstName} ${s.lastName} (${s.rollNumber})` }))}
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            disabled={!classId}
            containerClassName="sm:w-72"
          />
        </div>
      </Card>

      {!studentId ? (
        <Card>
          <EmptyState icon={<UserSearch size={26} />} title="Select a student" description="Pick a class and student to view their attendance summary." />
        </Card>
      ) : loading || !summary ? (
        <Card className="p-6">
          <div className="skeleton h-32 w-full" />
        </Card>
      ) : (
        <Card className="p-6">
          <div className="grid items-center gap-6 md:grid-cols-[220px_1fr]">
            <div className="flex flex-col items-center">
              <Gauge value={summary.percentage} size={150} label="Attendance" />
              <div className="mt-4 w-full">
                <ProgressBar value={summary.percentage} max={100} color={summary.percentage >= 75 ? "#16A34A" : summary.percentage >= 50 ? "#F0A500" : "#DC2626"} />
                <p className="mt-1.5 text-center text-[12px] text-muted">
                  {summary.total} school days recorded
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Pill label="Present" value={summary.present} color="#16A34A" />
              <Pill label="Absent" value={summary.absent} color="#DC2626" />
              <Pill label="Late" value={summary.late} color="#F0A500" />
              <Pill label="Excused" value={summary.excused} color="#1877F2" />
              <Pill label="Half Day" value={summary.halfDay} color="#0A3D7A" />
              <Pill label="Total Days" value={summary.total} color="#1A1D23" />
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
