import { useEffect, useState } from "react";
import { CalendarCheck, CheckCheck, Save } from "lucide-react";
import { Button, Card, EmptyState, ErrorState, Select } from "@/components/ui";
import { classService } from "@/services/classService";
import { studentService } from "@/services/studentService";
import { attendanceService } from "@/services/attendanceService";
import { useAsync } from "@/lib/hooks";
import { useToast } from "@/context/ToastContext";
import { apiMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { AttendanceStatus, Student } from "@/types";

const OPTIONS: { value: AttendanceStatus; label: string; short: string; active: string }[] = [
  { value: "present", label: "Present", short: "P", active: "bg-success text-white border-success" },
  { value: "absent", label: "Absent", short: "A", active: "bg-error text-white border-error" },
  { value: "late", label: "Late", short: "L", active: "bg-gold text-navy border-gold" },
  { value: "excused", label: "Excused", short: "E", active: "bg-primary text-white border-primary" },
  { value: "half_day", label: "Half Day", short: "H", active: "bg-navy text-white border-navy" },
];

const ROW_TINT: Record<AttendanceStatus, string> = {
  present: "bg-green-50/60",
  absent: "bg-red-50/60",
  late: "bg-amber-50/60",
  excused: "bg-primary-light/50",
  half_day: "bg-navy/5",
};

interface Mark {
  status: AttendanceStatus;
  remarks: string;
}

export function MarkAttendance() {
  const toast = useToast();
  const [classId, setClassId] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [marks, setMarks] = useState<Record<string, Mark>>({});
  const [saving, setSaving] = useState(false);

  const { data: classData } = useAsync(() => classService.all(), []);
  const classes = classData ?? [];

  const { data, loading, error, reload } = useAsync(async () => {
    if (!classId) return null;
    const students = await studentService.byClass(classId);
    const existing = await attendanceService.classAttendance(classId, date).catch(() => []);
    return { students, existing };
  }, [classId, date]);

  // Seed marks whenever the roster (class/date) changes.
  useEffect(() => {
    if (!data) return;
    const seeded: Record<string, Mark> = {};
    for (const s of data.students) {
      const found = data.existing.find((a) => a.studentId === s.id);
      seeded[s.id] = { status: found?.status ?? "present", remarks: found?.remarks ?? "" };
    }
    setMarks(seeded);
  }, [data]);

  function setStatus(studentId: string, status: AttendanceStatus) {
    setMarks((m) => ({ ...m, [studentId]: { ...m[studentId], status } }));
  }
  function setRemarks(studentId: string, remarks: string) {
    setMarks((m) => ({ ...m, [studentId]: { ...m[studentId], remarks } }));
  }
  function markAllPresent() {
    setMarks((m) => {
      const next = { ...m };
      for (const id of Object.keys(next)) next[id] = { ...next[id], status: "present" };
      return next;
    });
  }

  async function saveAll() {
    if (!data) return;
    setSaving(true);
    try {
      await attendanceService.bulkMark({
        classId,
        date,
        records: data.students.map((s) => ({
          studentId: s.id,
          status: marks[s.id]?.status ?? "present",
          remarks: marks[s.id]?.remarks || undefined,
        })),
      });
      toast.success(`Attendance saved for ${data.students.length} students.`);
    } catch (err) {
      toast.error(apiMessage(err, "Could not save attendance."));
    } finally {
      setSaving(false);
    }
  }

  const students: Student[] = data?.students ?? [];

  return (
    <div className="space-y-5">
      {/* Controls */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Select
            label="Class"
            placeholder="Select a class"
            options={classes.map((c) => ({ value: c.id, label: `${c.name} (${c.code})` }))}
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            containerClassName="sm:w-64"
          />
          <div className="sm:w-52">
            <label className="mb-1.5 block text-[13px] font-semibold text-ink">Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="field" />
          </div>
          {classId && students.length > 0 && (
            <div className="flex flex-1 justify-end gap-2">
              <Button variant="outline" leftIcon={<CheckCheck size={16} />} onClick={markAllPresent}>
                Mark all present
              </Button>
              <Button variant="gold" leftIcon={<Save size={16} />} isLoading={saving} onClick={saveAll}>
                Save All
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Roster */}
      {!classId ? (
        <Card>
          <EmptyState icon={<CalendarCheck size={26} />} title="Select a class to begin" description="Choose a class and date to mark attendance for its students." />
        </Card>
      ) : error ? (
        <Card>
          <ErrorState message={error} onRetry={reload} />
        </Card>
      ) : loading ? (
        <Card className="divide-y divide-line">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 p-4">
              <div className="skeleton h-10 w-10 rounded-full" />
              <div className="skeleton h-4 w-40" />
              <div className="skeleton ml-auto h-8 w-64" />
            </div>
          ))}
        </Card>
      ) : students.length === 0 ? (
        <Card>
          <EmptyState title="No students in this class" description="Add students to this class to mark attendance." />
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="hidden grid-cols-[1fr_auto_auto] gap-4 border-b border-line px-4 py-3 text-[11px] font-bold uppercase tracking-label text-muted sm:grid">
            <span>Student</span>
            <span className="px-2">Status</span>
            <span className="w-48">Remarks</span>
          </div>
          <ul>
            {students.map((s) => {
              const mark = marks[s.id] ?? { status: "present" as AttendanceStatus, remarks: "" };
              return (
                <li
                  key={s.id}
                  className={cn(
                    "flex flex-col gap-3 border-b border-line/70 px-4 py-3 transition-colors sm:grid sm:grid-cols-[1fr_auto_auto] sm:items-center sm:gap-4",
                    ROW_TINT[mark.status],
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div>
                      <p className="font-semibold text-ink">
                        {s.firstName} {s.lastName}
                      </p>
                      <p className="text-[12px] text-muted">Roll {s.rollNumber}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {OPTIONS.map((opt) => {
                      const selected = mark.status === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          aria-label={opt.label}
                          aria-pressed={selected}
                          onClick={() => setStatus(s.id, opt.value)}
                          className={cn(
                            "flex h-9 items-center gap-1 rounded-lg border px-2.5 text-[12px] font-semibold transition-all",
                            selected ? opt.active : "border-line bg-white text-muted hover:border-slate-300",
                          )}
                        >
                          <span className="sm:hidden md:inline">{opt.label}</span>
                          <span className="hidden sm:inline md:hidden">{opt.short}</span>
                        </button>
                      );
                    })}
                  </div>

                  <input
                    value={mark.remarks}
                    onChange={(e) => setRemarks(s.id, e.target.value)}
                    placeholder="Remarks"
                    className="field h-9 w-full py-1 text-[13px] sm:w-48"
                  />
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </div>
  );
}
