import { FormEvent, useMemo, useState } from "react";
import { ChevronDown, Landmark } from "lucide-react";
import { Button, Drawer, Input, Select, Textarea } from "@/components/ui";
import { DEPARTMENTS, DESIGNATIONS, QUALIFICATIONS, TEACHER_TYPES } from "@/lib/constants";
import { teacherService } from "@/services/teacherService";
import { useToast } from "@/context/ToastContext";
import { apiMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Teacher, TeacherInput, TeacherStatus, TeacherType } from "@/types";

type FormShape = Record<string, string>;

const TEACHER_STATUSES = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "on_leave", label: "On Leave" },
  { value: "suspended", label: "Suspended" },
];

const EMPTY: FormShape = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  employeeId: "",
  designation: "",
  department: "",
  qualification: "",
  specialization: "",
  experienceYears: "0",
  joiningDate: new Date().toISOString().slice(0, 10),
  salary: "",
  teacherType: "full_time",
  status: "active",
  bankName: "",
  accountNumber: "",
  accountName: "",
  sortCode: "",
  emergencyContactName: "",
  emergencyContactPhone: "",
  bio: "",
};

function fromTeacher(t: Teacher): FormShape {
  const out: FormShape = { ...EMPTY };
  for (const key of Object.keys(EMPTY)) {
    const value = (t as unknown as Record<string, unknown>)[key];
    out[key] = value == null ? "" : String(value);
  }
  return out;
}

export function TeacherFormDrawer({
  open,
  onClose,
  onSaved,
  teacher,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  teacher: Teacher | null;
}) {
  const toast = useToast();
  const initial = useMemo(() => (teacher ? fromTeacher(teacher) : EMPTY), [teacher]);
  const [form, setForm] = useState<FormShape>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [showBank, setShowBank] = useState(false);

  function update(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  }

  function validate() {
    const next: Record<string, string> = {};
    if (!form.firstName.trim()) next.firstName = "Required";
    if (!form.lastName.trim()) next.lastName = "Required";
    if (!form.email.trim()) next.email = "Required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Enter a valid email";
    if (!form.employeeId.trim()) next.employeeId = "Required";
    if (!form.designation) next.designation = "Select one";
    if (!form.department) next.department = "Select one";
    if (!form.qualification) next.qualification = "Select one";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);

    const payload: TeacherInput = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      phone: form.phone || null,
      employeeId: form.employeeId.trim(),
      designation: form.designation,
      department: form.department,
      qualification: form.qualification,
      specialization: form.specialization || null,
      experienceYears: Number(form.experienceYears) || 0,
      joiningDate: form.joiningDate,
      salary: form.salary ? Number(form.salary) : null,
      teacherType: form.teacherType as TeacherType,
      status: form.status as TeacherStatus,
      bankName: form.bankName || null,
      accountNumber: form.accountNumber || null,
      accountName: form.accountName || null,
      sortCode: form.sortCode || null,
      emergencyContactName: form.emergencyContactName || null,
      emergencyContactPhone: form.emergencyContactPhone || null,
      bio: form.bio || null,
    };

    try {
      if (teacher) {
        await teacherService.update(teacher.id, payload);
        toast.success("Teacher updated successfully.");
      } else {
        await teacherService.create(payload);
        toast.success("Teacher added successfully.");
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(apiMessage(err, "Could not save teacher."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={teacher ? "Edit Teacher" : "Add Teacher"}
      description={teacher ? `Employee ID ${teacher.employeeId}` : "Create a new staff profile"}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} isLoading={saving}>
            {teacher ? "Save Changes" : "Add Teacher"}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <p className="mb-3 text-[11px] font-bold uppercase tracking-label text-muted">Personal</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="First Name" value={form.firstName} onChange={(e) => update("firstName", e.target.value)} error={errors.firstName} required />
            <Input label="Last Name" value={form.lastName} onChange={(e) => update("lastName", e.target.value)} error={errors.lastName} required />
            <Input label="Email" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} error={errors.email} required />
            <Input label="Phone" value={form.phone} onChange={(e) => update("phone", e.target.value)} />
          </div>
        </div>

        <div>
          <p className="mb-3 text-[11px] font-bold uppercase tracking-label text-muted">Employment</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Employee ID" value={form.employeeId} onChange={(e) => update("employeeId", e.target.value)} error={errors.employeeId} className="font-mono" placeholder="EMP-2026-014" required />
            <Select label="Teacher Type" options={TEACHER_TYPES} value={form.teacherType} onChange={(e) => update("teacherType", e.target.value)} />
            <Select label="Designation" placeholder="Select" options={DESIGNATIONS} value={form.designation} onChange={(e) => update("designation", e.target.value)} error={errors.designation} required />
            <Select label="Department" placeholder="Select" options={DEPARTMENTS} value={form.department} onChange={(e) => update("department", e.target.value)} error={errors.department} required />
            <Select label="Qualification" placeholder="Select" options={QUALIFICATIONS} value={form.qualification} onChange={(e) => update("qualification", e.target.value)} error={errors.qualification} required />
            <Input label="Specialization" value={form.specialization} onChange={(e) => update("specialization", e.target.value)} placeholder="e.g. Pure Mathematics" />
            <Input label="Experience (years)" type="number" min={0} value={form.experienceYears} onChange={(e) => update("experienceYears", e.target.value)} />
            <Input label="Joining Date" type="date" value={form.joiningDate} onChange={(e) => update("joiningDate", e.target.value)} />
            <Input label="Salary (₦)" type="number" min={0} value={form.salary} onChange={(e) => update("salary", e.target.value)} placeholder="Optional" />
            <Select label="Status" options={TEACHER_STATUSES} value={form.status} onChange={(e) => update("status", e.target.value)} />
          </div>
        </div>

        {/* Collapsible bank details */}
        <div className="rounded-xl border border-line">
          <button
            type="button"
            onClick={() => setShowBank((s) => !s)}
            className="flex w-full items-center justify-between px-4 py-3 text-left"
          >
            <span className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Landmark size={16} className="text-primary" /> Bank Details
              <span className="text-[12px] font-normal text-muted">(optional)</span>
            </span>
            <ChevronDown size={18} className={cn("text-muted transition-transform", showBank && "rotate-180")} />
          </button>
          {showBank && (
            <div className="grid grid-cols-1 gap-4 border-t border-line p-4 sm:grid-cols-2">
              <Input label="Bank Name" value={form.bankName} onChange={(e) => update("bankName", e.target.value)} />
              <Input label="Account Name" value={form.accountName} onChange={(e) => update("accountName", e.target.value)} />
              <Input label="Account Number" value={form.accountNumber} onChange={(e) => update("accountNumber", e.target.value)} className="font-mono" />
              <Input label="Sort Code" value={form.sortCode} onChange={(e) => update("sortCode", e.target.value)} className="font-mono" />
            </div>
          )}
        </div>

        <div>
          <p className="mb-3 text-[11px] font-bold uppercase tracking-label text-muted">Other</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Emergency Contact Name" value={form.emergencyContactName} onChange={(e) => update("emergencyContactName", e.target.value)} />
            <Input label="Emergency Contact Phone" value={form.emergencyContactPhone} onChange={(e) => update("emergencyContactPhone", e.target.value)} />
          </div>
          <Textarea label="Bio" rows={3} value={form.bio} onChange={(e) => update("bio", e.target.value)} containerClassName="mt-4" placeholder="Short professional bio…" />
        </div>
      </form>
    </Drawer>
  );
}
