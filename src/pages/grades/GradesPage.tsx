import { useState } from "react";
import { BarChart3, GraduationCap } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { AddGradeForm } from "@/components/grades/AddGradeForm";
import { GradingScaleCard } from "@/components/grades/GradingScaleCard";
import {
  Badge,
  Card,
  CardHeader,
  DataTable,
  EmptyState,
  ErrorState,
  Select,
  type Column,
} from "@/components/ui";
import { classService } from "@/services/classService";
import { studentService } from "@/services/studentService";
import { gradeService } from "@/services/gradeService";
import { useAsync } from "@/lib/hooks";
import { useAuth } from "@/context/AuthContext";
import type { Grade } from "@/types";

export default function GradesPage() {
  const { hasRole } = useAuth();
  const canManage = hasRole("admin", "teacher");
  const [classId, setClassId] = useState("");
  const [studentId, setStudentId] = useState("");

  const { data: classData } = useAsync(() => classService.all(), []);
  const classes = classData ?? [];

  const { data: students } = useAsync(async () => (classId ? studentService.byClass(classId) : []), [classId]);
  const { data: gpa, reload: reloadGpa } = useAsync(
    async () => (studentId ? gradeService.gpa(studentId) : null),
    [studentId],
  );
  const { data: grades, loading, error, reload: reloadGrades } = useAsync(
    async () => (studentId ? gradeService.studentGrades(studentId, { limit: 100 }) : null),
    [studentId],
  );

  function reloadAll() {
    reloadGpa();
    reloadGrades();
  }

  const gpaValue = gpa?.gpa ?? 0;
  const gpaColor = gpaValue >= 3 ? "#16A34A" : gpaValue >= 2 ? "#F0A500" : "#DC2626";

  const columns: Column<Grade>[] = [
    { key: "subject", header: "Subject", render: (g) => <span className="font-medium text-ink">{g.subject}</span> },
    { key: "examType", header: "Exam", render: (g) => g.examName || g.examType },
    { key: "marks", header: "Marks", render: (g) => `${g.marksObtained}/${g.totalMarks}` },
    { key: "percentage", header: "Percentage", render: (g) => `${g.percentage}%` },
    { key: "grade", header: "Grade", render: (g) => <Badge tone="navy">{g.grade}</Badge> },
    { key: "gradePoint", header: "Grade Point", align: "right", render: (g) => g.gradePoint.toFixed(1) },
  ];

  return (
    <div>
      <PageHeader title="Grades" description="Record exam results and track student GPA." />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          {/* Student picker */}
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
                containerClassName="sm:flex-1"
              />
            </div>
          </Card>

          {!studentId ? (
            <Card>
              <EmptyState
                icon={<GraduationCap size={26} />}
                title="Select a student"
                description="Choose a class and student to view or record grades."
              />
            </Card>
          ) : (
            <>
              {canManage && <AddGradeForm key={studentId} studentId={studentId} onAdded={reloadAll} />}

              {/* GPA */}
              <Card className="flex items-center justify-between p-6">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-label text-muted">Cumulative GPA</p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-5xl font-extrabold tracking-tighter" style={{ color: gpaColor }}>
                      {gpaValue.toFixed(2)}
                    </span>
                    <span className="text-sm text-muted">out of 4.0</span>
                  </div>
                </div>
                <div className="hidden text-right sm:block">
                  <p className="text-sm text-muted">Subjects assessed</p>
                  <p className="text-2xl font-bold text-ink">{gpa?.totalSubjects ?? 0}</p>
                </div>
              </Card>

              {/* Grades table */}
              <Card>
                <CardHeader title="Grade Records" />
                {error ? (
                  <ErrorState message={error} onRetry={reloadGrades} />
                ) : (
                  <DataTable
                    columns={columns}
                    data={grades?.items ?? []}
                    rowKey={(g) => g.id}
                    loading={loading}
                    emptyState={<EmptyState icon={<BarChart3 size={26} />} title="No grades recorded yet" description={canManage ? "Use the form above to add the first grade." : undefined} />}
                  />
                )}
              </Card>
            </>
          )}
        </div>

        <aside className="lg:sticky lg:top-20 lg:self-start">
          <GradingScaleCard />
        </aside>
      </div>
    </div>
  );
}
