import { FormEvent, useState } from "react";
import { Button, Input, Modal, Select, Textarea } from "@/components/ui";
import { ACADEMIC_YEARS, FEE_TYPES, TERMS } from "@/lib/constants";
import { studentService } from "@/services/studentService";
import { feeService } from "@/services/feeService";
import { useAsync } from "@/lib/hooks";
import { useToast } from "@/context/ToastContext";
import { apiMessage } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import type { FeeInput, SchoolClass } from "@/types";

export function CreateFeeModal({
  open,
  onClose,
  onSaved,
  classes,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  classes: SchoolClass[];
}) {
  const toast = useToast();
  const [classId, setClassId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [feeType, setFeeType] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [discount, setDiscount] = useState("0");
  const [fine, setFine] = useState("0");
  const [dueDate, setDueDate] = useState("");
  const [year, setYear] = useState<string>(ACADEMIC_YEARS[1]);
  const [term, setTerm] = useState<string>(TERMS[0]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const { data: students } = useAsync(async () => (classId ? studentService.byClass(classId) : []), [classId]);

  const net = (Number(amount) || 0) - (Number(discount) || 0) + (Number(fine) || 0);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!studentId) next.studentId = "Select a student";
    if (!feeType) next.feeType = "Select a fee type";
    if (!amount || Number(amount) <= 0) next.amount = "Enter a valid amount";
    if (!dueDate) next.dueDate = "Select a due date";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    const payload: FeeInput = {
      studentId,
      feeType,
      description: description || undefined,
      amount: Number(amount),
      discount: Number(discount) || 0,
      fine: Number(fine) || 0,
      dueDate,
      academicYear: year,
      term,
    };
    try {
      await feeService.create(payload);
      toast.success("Fee invoice created.");
      onSaved();
      onClose();
    } catch (err) {
      toast.error(apiMessage(err, "Could not create fee."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create Fee"
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} isLoading={saving}>
            Create Fee
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Class"
          placeholder="Select class"
          options={classes.map((c) => ({ value: c.id, label: c.name }))}
          value={classId}
          onChange={(e) => {
            setClassId(e.target.value);
            setStudentId("");
          }}
        />
        <Select
          label="Student"
          placeholder={classId ? "Select student" : "Select a class first"}
          options={(students ?? []).map((s) => ({ value: s.id, label: `${s.firstName} ${s.lastName}` }))}
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          error={errors.studentId}
          disabled={!classId}
        />
        <Select label="Fee Type" placeholder="Select type" options={FEE_TYPES} value={feeType} onChange={(e) => setFeeType(e.target.value)} error={errors.feeType} required />
        <Input label="Amount (₦)" type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} error={errors.amount} required />
        <Input label="Discount (₦)" type="number" min={0} value={discount} onChange={(e) => setDiscount(e.target.value)} />
        <Input label="Fine (₦)" type="number" min={0} value={fine} onChange={(e) => setFine(e.target.value)} />
        <Input label="Due Date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} error={errors.dueDate} required />
        <Select label="Academic Year" options={[...ACADEMIC_YEARS]} value={year} onChange={(e) => setYear(e.target.value)} />
        <Select label="Term" options={[...TERMS]} value={term} onChange={(e) => setTerm(e.target.value)} />
        <Textarea label="Description" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} containerClassName="sm:col-span-2" placeholder="e.g. Tuition Fee – Term 1 2026" />

        <div className="flex items-center justify-between rounded-xl bg-canvas px-4 py-3 sm:col-span-2">
          <span className="text-[13px] font-medium text-muted">Net Payable</span>
          <span className="text-lg font-bold text-ink">{formatCurrency(net)}</span>
        </div>
      </form>
    </Modal>
  );
}
