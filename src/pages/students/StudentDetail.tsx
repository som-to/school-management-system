import { useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, BarChart3, ClipboardList, Receipt, User } from "lucide-react";
import {
  Avatar,
  Badge,
  Card,
  CardHeader,
  DataTable,
  EmptyState,
  ErrorState,
  Gauge,
  Skeleton,
  StatusBadge,
  AttendanceBadge,
  Tabs,
  type Column,
} from "@/components/ui";
import { studentService } from "@/services/studentService";
import { attendanceService } from "@/services/attendanceService";
import { gradeService } from "@/services/gradeService";
import { feeService } from "@/services/feeService";
import { useAsync } from "@/lib/hooks";
import { avatarHue, formatCurrency, formatDate, humanize } from "@/lib/utils";
import type { AttendanceRecord, Fee, Grade, Student } from "@/types";

function InfoItem({ label, value }: { label: string; value?: ReactNode }) {
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-label text-muted">{label}</p>
      <p className="mt-1 text-sm text-ink">{value || "—"}</p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="gold-stripe relative mb-5 inline-block text-base font-semibold text-ink">{title}</h3>
      <div className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">{children}</div>
    </div>
  );
}

function OverviewTab({ s }: { s: Student }) {
  return (
    <div className="space-y-8">
      <Section title="Personal Information">
        <InfoItem label="Full Name" value={`${s.firstName} ${s.lastName}`} />
        <InfoItem label="Admission No." value={<span className="font-mono">{s.admissionNumber}</span>} />
        <InfoItem label="Admission Date" value={formatDate(s.admissionDate)} />
        <InfoItem label="Date of Birth" value={s.dateOfBirth ? formatDate(s.dateOfBirth) : "—"} />
        <InfoItem label="Gender" value={s.gender ? humanize(s.gender) : "—"} />
        <InfoItem label="Blood Group" value={s.bloodGroup} />
        <InfoItem label="Class" value={s.className} />
        <InfoItem label="Section" value={s.section} />
        <InfoItem label="Roll Number" value={s.rollNumber} />
      </Section>
      <Section title="Family Information">
        <InfoItem label="Father" value={s.fatherName} />
        <InfoItem label="Father's Occupation" value={s.fatherOccupation} />
        <InfoItem label="Father's Phone" value={s.fatherPhone} />
        <InfoItem label="Mother" value={s.motherName} />
        <InfoItem label="Mother's Occupation" value={s.motherOccupation} />
        <InfoItem label="Mother's Phone" value={s.motherPhone} />
        <InfoItem label="Guardian" value={s.guardianName} />
        <InfoItem label="Guardian Relation" value={s.guardianRelation} />
        <InfoItem label="Guardian Phone" value={s.guardianPhone} />
      </Section>
      <Section title="Medical & Emergency">
        <InfoItem label="Medical Conditions" value={s.medicalConditions} />
        <InfoItem label="Allergies" value={s.allergies} />
        <InfoItem label="Emergency Contact" value={s.emergencyContactName} />
        <InfoItem label="Emergency Phone" value={s.emergencyContactPhone} />
      </Section>
      <Section title="Transport & Address">
        <InfoItem label="Transport Mode" value={s.transportMode ? humanize(s.transportMode) : "—"} />
        <InfoItem label="Bus Route" value={s.busRoute} />
        <InfoItem label="Home Address" value={s.address} />
      </Section>
    </div>
  );
}

function StatPill({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-xl border border-line bg-white p-4 text-center">
      <p className="text-2xl font-extrabold" style={{ color }}>
        {value}
      </p>
      <p className="mt-0.5 text-[12px] font-medium text-muted">{label}</p>
    </div>
  );
}

function AttendanceTab({ id }: { id: string }) {
  const { data: summary } = useAsync(() => attendanceService.summary(id), [id]);
  const { data: history, loading, error, reload } = useAsync(
    () => attendanceService.studentHistory(id, { limit: 10 }),
    [id],
  );

  const columns: Column<AttendanceRecord>[] = [
    { key: "date", header: "Date", render: (r) => formatDate(r.date) },
    { key: "status", header: "Status", render: (r) => <AttendanceBadge status={r.status} /> },
    { key: "remarks", header: "Remarks", render: (r) => r.remarks || "—" },
    { key: "markedByName", header: "Marked By", render: (r) => r.markedByName || "—" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-[200px_1fr]">
        <Card className="flex flex-col items-center justify-center p-5">
          <Gauge value={summary?.percentage ?? 0} label="Attendance" />
        </Card>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <StatPill label="Present" value={summary?.present ?? 0} color="#16A34A" />
          <StatPill label="Absent" value={summary?.absent ?? 0} color="#DC2626" />
          <StatPill label="Late" value={summary?.late ?? 0} color="#F0A500" />
          <StatPill label="Excused" value={summary?.excused ?? 0} color="#1877F2" />
          <StatPill label="Half Day" value={summary?.halfDay ?? 0} color="#0A3D7A" />
        </div>
      </div>
      <Card>
        <CardHeader title="Recent Attendance" />
        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <DataTable
            columns={columns}
            data={history?.items ?? []}
            rowKey={(r) => r.id}
            loading={loading}
            emptyState={<EmptyState icon={<ClipboardList size={26} />} title="No attendance records yet" />}
          />
        )}
      </Card>
    </div>
  );
}

function GradesTab({ id }: { id: string }) {
  const { data: gpa } = useAsync(() => gradeService.gpa(id), [id]);
  const { data: grades, loading, error, reload } = useAsync(() => gradeService.studentGrades(id, { limit: 50 }), [id]);

  const gpaValue = gpa?.gpa ?? 0;
  const gpaColor = gpaValue >= 3 ? "#16A34A" : gpaValue >= 2 ? "#F0A500" : "#DC2626";

  const columns: Column<Grade>[] = [
    { key: "subject", header: "Subject", render: (g) => <span className="font-medium text-ink">{g.subject}</span> },
    { key: "examType", header: "Exam", render: (g) => g.examName || g.examType },
    { key: "marks", header: "Marks", render: (g) => `${g.marksObtained}/${g.totalMarks}` },
    { key: "percentage", header: "%", render: (g) => `${g.percentage}%` },
    { key: "grade", header: "Grade", render: (g) => <Badge tone="navy">{g.grade}</Badge> },
    { key: "gradePoint", header: "Grade Point", align: "right", render: (g) => g.gradePoint.toFixed(1) },
  ];

  return (
    <div className="space-y-6">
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
      <Card>
        <CardHeader title="Grade Records" />
        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <DataTable
            columns={columns}
            data={grades?.items ?? []}
            rowKey={(g) => g.id}
            loading={loading}
            emptyState={<EmptyState icon={<BarChart3 size={26} />} title="No grades recorded yet" />}
          />
        )}
      </Card>
    </div>
  );
}

function FeesTab({ id }: { id: string }) {
  const { data, loading, error, reload } = useAsync(() => feeService.studentFees(id, { limit: 50 }), [id]);

  const columns: Column<Fee>[] = [
    { key: "feeType", header: "Fee Type", render: (f) => <span className="font-medium text-ink">{f.feeType}</span> },
    { key: "receiptNumber", header: "Receipt No.", render: (f) => <span className="font-mono text-[13px]">{f.receiptNumber || "—"}</span> },
    { key: "amount", header: "Amount", render: (f) => formatCurrency(f.amount) },
    { key: "paidAmount", header: "Paid", render: (f) => formatCurrency(f.paidAmount) },
    { key: "balance", header: "Balance", render: (f) => <span className={f.balance > 0 ? "font-semibold text-error" : "text-ink"}>{formatCurrency(f.balance)}</span> },
    { key: "status", header: "Status", render: (f) => <StatusBadge status={f.status} dot={false} /> },
    { key: "dueDate", header: "Due Date", align: "right", render: (f) => formatDate(f.dueDate) },
  ];

  return (
    <Card>
      <CardHeader title="Fee Records" />
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <DataTable
          columns={columns}
          data={data?.items ?? []}
          rowKey={(f) => f.id}
          loading={loading}
          emptyState={<EmptyState icon={<Receipt size={26} />} title="No fee records yet" />}
        />
      )}
    </Card>
  );
}

export default function StudentDetail() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState("overview");
  const { data: student, loading, error, reload } = useAsync(() => studentService.get(id), [id]);

  const tabs = [
    { key: "overview", label: "Overview", icon: <User size={16} /> },
    { key: "attendance", label: "Attendance", icon: <ClipboardList size={16} /> },
    { key: "grades", label: "Grades", icon: <BarChart3 size={16} /> },
    { key: "fees", label: "Fees", icon: <Receipt size={16} /> },
  ];

  return (
    <div>
      <button
        onClick={() => navigate("/students")}
        className="mb-4 flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft size={16} /> Back to Students
      </button>

      {error ? (
        <Card>
          <ErrorState message={error} onRetry={reload} title="Couldn't load student" />
        </Card>
      ) : loading || !student ? (
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="skeleton h-20 w-20 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
        </Card>
      ) : (
        <>
          {/* Header card */}
          <Card className="p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Avatar name={`${student.firstName} ${student.lastName}`} size="xl" color={avatarHue(student.id)} />
              <div className="flex-1">
                <h2 className="text-2xl font-bold tracking-tight text-ink">
                  {student.firstName} {student.lastName}
                </h2>
                <p className="mt-0.5 font-mono text-[13px] text-muted">{student.admissionNumber}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Badge tone="navy">{student.className || "Unassigned"}</Badge>
                  <Badge tone="neutral">Section {student.section}</Badge>
                  <StatusBadge status={student.status} />
                </div>
              </div>
            </div>
          </Card>

          <div className="mt-6">
            <Tabs tabs={tabs} active={tab} onChange={setTab} />
            <div className="pt-6">
              {tab === "overview" && (
                <Card className="p-6">
                  <OverviewTab s={student} />
                </Card>
              )}
              {tab === "attendance" && <AttendanceTab id={student.id} />}
              {tab === "grades" && <GradesTab id={student.id} />}
              {tab === "fees" && <FeesTab id={student.id} />}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
