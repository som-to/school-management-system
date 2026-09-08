import { FormEvent, useState } from "react";
import { PlusCircle } from "lucide-react";
import { Button, Card, CardBody, CardHeader, Input, Select, Textarea } from "@/components/ui";
import { ACADEMIC_YEARS, EXAM_TYPES, SUBJECTS, TERMS, gradeFromPercentage } from "@/lib/constants";
import { gradeService } from "@/services/gradeService";
import { useToast } from "@/context/ToastContext";
import { apiMessage } from "@/lib/api";

export function AddGradeForm({ studentId, onAdded }: { studentId: string; onAdded: () => void }) {
  const toast = useToast();
  const [subject, setSubject] = useState("");
  const [examType, setExamType] = useState("");
  const [examName, setExamName] = useState("");
  const [obtained, setObtained] = useState("");
  const [total, setTotal] = useState("100");
  const [term, setTerm] = useState<string>(TERMS[0]);
  const [year, setYear] = useState<string>(ACADEMIC_YEARS[1]);
  const [remarks, setRemarks] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const obtainedNum = Number(obtained);
  const totalNum = Number(total);
  const valid =
    obtained !== "" && total !== "" && totalNum > 0 && obtainedNum >= 0 && obtainedNum <= totalNum;
  const percentage = valid ? (obtainedNum / totalNum) * 100 : null;
  const preview = percentage != null ? gradeFromPercentage(percentage) : null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!subject) next.subject = "Select a subject";
    if (!examType) next.examType = "Select an exam";
    if (!valid) next.obtained = "Enter valid marks";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      await gradeService.add({
        studentId,
        subject,
        examType,
        examName: examName || undefined,
        marksObtained: obtainedNum,
        totalMarks: totalNum,
        term,
        academicYear: year,
        remarks: remarks || undefined,
      });
      toast.success(`Grade recorded for ${subject}.`);
      setSubject("");
      setExamType("");
      setExamName("");
      setObtained("");
      setTotal("100");
      setRemarks("");
      onAdded();
    } catch (err) {
      toast.error(apiMessage(err, "Could not save grade."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader title="Add Grade" subtitle="Record a new exam result" />
      <CardBody>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select label="Subject" placeholder="Select subject" options={SUBJECTS} value={subject} onChange={(e) => setSubject(e.target.value)} error={errors.subject} required />
            <Select label="Exam" placeholder="Select exam" options={EXAM_TYPES} value={examType} onChange={(e) => setExamType(e.target.value)} error={errors.examType} required />
            <Input label="Marks Obtained" type="number" min={0} max={totalNum || undefined} value={obtained} onChange={(e) => setObtained(e.target.value)} error={errors.obtained} required />
            <Input label="Total Marks" type="number" min={1} value={total} onChange={(e) => setTotal(e.target.value)} required />
            <Select label="Term" options={[...TERMS]} value={term} onChange={(e) => setTerm(e.target.value)} />
            <Select label="Academic Year" options={[...ACADEMIC_YEARS]} value={year} onChange={(e) => setYear(e.target.value)} />
          </div>
          <Textarea label="Remarks" rows={2} value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Optional comment…" />

          {/* Live preview */}
          <div className="flex items-center justify-between rounded-xl border border-line bg-canvas px-4 py-3">
            <span className="text-[13px] font-medium text-muted">Calculated Grade</span>
            {preview && percentage != null ? (
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-ink">{percentage.toFixed(1)}%</span>
                <span className="flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-sm font-bold text-white" style={{ backgroundColor: preview.color }}>
                  {preview.grade}
                </span>
                <span className="font-mono text-sm font-semibold" style={{ color: preview.color }}>
                  {preview.gradePoint.toFixed(1)} GP
                </span>
              </div>
            ) : (
              <span className="text-[13px] text-muted">Enter marks to preview</span>
            )}
          </div>

          <Button type="submit" isLoading={saving} leftIcon={<PlusCircle size={18} />} fullWidth>
            Save Grade
          </Button>
        </form>
      </CardBody>
    </Card>
  );
}
