import { FormEvent, useMemo, useState } from "react";
import { Button, Drawer, Input, Select, Tabs, Textarea } from "@/components/ui";
import { BLOOD_GROUPS, SECTIONS, STUDENT_STATUSES, TRANSPORT_MODES } from "@/lib/constants";
import { studentService } from "@/services/studentService";
import { useToast } from "@/context/ToastContext";
import { apiMessage } from "@/lib/api";
import type { SchoolClass, Student, StudentInput, StudentStatus, TransportMode } from "@/types";

type FormShape = Record<string, string>;

const EMPTY: FormShape = {
  firstName: "",
  lastName: "",
  admissionNumber: "",
  admissionDate: new Date().toISOString().slice(0, 10),
  classId: "",
  section: "",
  rollNumber: "",
  bloodGroup: "",
  gender: "",
  dateOfBirth: "",
  status: "active",
  fatherName: "",
  fatherOccupation: "",
  fatherPhone: "",
  motherName: "",
  motherOccupation: "",
  motherPhone: "",
  guardianName: "",
  guardianRelation: "",
  guardianPhone: "",
  medicalConditions: "",
  allergies: "",
  emergencyContactName: "",
  emergencyContactPhone: "",
  transportMode: "",
  busRoute: "",
  address: "",
};

function fromStudent(s: Student): FormShape {
  const out: FormShape = { ...EMPTY };
  for (const key of Object.keys(EMPTY)) {
    const value = (s as unknown as Record<string, unknown>)[key];
    out[key] = value == null ? "" : String(value);
  }
  return out;
}

const TABS = [
  { key: "basic", label: "Basic Info" },
  { key: "family", label: "Family Info" },
  { key: "medical", label: "Medical & Emergency" },
  { key: "transport", label: "Transport" },
];

export function StudentFormDrawer({
  open,
  onClose,
  onSaved,
  student,
  classes,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  student: Student | null;
  classes: SchoolClass[];
}) {
  const toast = useToast();
  const initial = useMemo(() => (student ? fromStudent(student) : EMPTY), [student]);
  const [form, setForm] = useState<FormShape>(initial);
  const [tab, setTab] = useState("basic");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const classOptions = classes.map((c) => ({ value: c.id, label: `${c.name} (${c.code})` }));

  function update(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  }

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!form.firstName.trim()) next.firstName = "Required";
    if (!form.lastName.trim()) next.lastName = "Required";
    if (!form.admissionNumber.trim()) next.admissionNumber = "Required";
    if (!form.classId) next.classId = "Select a class";
    if (!form.section) next.section = "Select a section";
    if (!form.rollNumber.trim()) next.rollNumber = "Required";
    setErrors(next);
    if (Object.keys(next).length) {
      setTab("basic");
      return false;
    }
    return true;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);

    const payload: StudentInput = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      admissionNumber: form.admissionNumber.trim(),
      admissionDate: form.admissionDate,
      classId: form.classId,
      section: form.section,
      rollNumber: form.rollNumber.trim(),
      status: form.status as StudentStatus,
      bloodGroup: (form.bloodGroup || null) as StudentInput["bloodGroup"],
      gender: (form.gender || null) as StudentInput["gender"],
      dateOfBirth: form.dateOfBirth || null,
      fatherName: form.fatherName || null,
      fatherOccupation: form.fatherOccupation || null,
      fatherPhone: form.fatherPhone || null,
      motherName: form.motherName || null,
      motherOccupation: form.motherOccupation || null,
      motherPhone: form.motherPhone || null,
      guardianName: form.guardianName || null,
      guardianRelation: form.guardianRelation || null,
      guardianPhone: form.guardianPhone || null,
      medicalConditions: form.medicalConditions || null,
      allergies: form.allergies || null,
      emergencyContactName: form.emergencyContactName || null,
      emergencyContactPhone: form.emergencyContactPhone || null,
      transportMode: (form.transportMode || null) as TransportMode | null,
      busRoute: form.busRoute || null,
      address: form.address || null,
    };

    try {
      if (student) {
        await studentService.update(student.id, payload);
        toast.success("Student updated successfully.");
      } else {
        await studentService.create(payload);
        toast.success("Student added successfully.");
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(apiMessage(err, "Could not save student."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={student ? "Edit Student" : "Add Student"}
      description={student ? `Admission No. ${student.admissionNumber}` : "Create a new student profile"}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} isLoading={saving}>
            {student ? "Save Changes" : "Add Student"}
          </Button>
        </>
      }
    >
      <Tabs tabs={TABS} active={tab} onChange={setTab} className="mb-5" />
      <form onSubmit={handleSubmit} className="space-y-4">
        {tab === "basic" && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="First Name" value={form.firstName} onChange={(e) => update("firstName", e.target.value)} error={errors.firstName} required />
            <Input label="Last Name" value={form.lastName} onChange={(e) => update("lastName", e.target.value)} error={errors.lastName} required />
            <Input label="Admission Number" value={form.admissionNumber} onChange={(e) => update("admissionNumber", e.target.value)} error={errors.admissionNumber} placeholder="ADM-2026-001" className="font-mono" required />
            <Input label="Admission Date" type="date" value={form.admissionDate} onChange={(e) => update("admissionDate", e.target.value)} />
            <Select label="Class" placeholder="Select class" options={classOptions} value={form.classId} onChange={(e) => update("classId", e.target.value)} error={errors.classId} required />
            <Select label="Section" placeholder="Select section" options={[...SECTIONS]} value={form.section} onChange={(e) => update("section", e.target.value)} error={errors.section} required />
            <Input label="Roll Number" value={form.rollNumber} onChange={(e) => update("rollNumber", e.target.value)} error={errors.rollNumber} required />
            <Select label="Blood Group" placeholder="Select" options={[...BLOOD_GROUPS]} value={form.bloodGroup} onChange={(e) => update("bloodGroup", e.target.value)} />
            <Select label="Gender" placeholder="Select" options={[{ value: "male", label: "Male" }, { value: "female", label: "Female" }, { value: "other", label: "Other" }]} value={form.gender} onChange={(e) => update("gender", e.target.value)} />
            <Input label="Date of Birth" type="date" value={form.dateOfBirth} onChange={(e) => update("dateOfBirth", e.target.value)} />
            <Select label="Status" options={STUDENT_STATUSES} value={form.status} onChange={(e) => update("status", e.target.value)} containerClassName="sm:col-span-2" />
          </div>
        )}

        {tab === "family" && (
          <div className="space-y-5">
            {(["father", "mother"] as const).map((parent) => (
              <div key={parent}>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-label text-muted">
                  {parent === "father" ? "Father" : "Mother"}
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <Input label="Name" value={form[`${parent}Name`]} onChange={(e) => update(`${parent}Name`, e.target.value)} />
                  <Input label="Occupation" value={form[`${parent}Occupation`]} onChange={(e) => update(`${parent}Occupation`, e.target.value)} />
                  <Input label="Phone" value={form[`${parent}Phone`]} onChange={(e) => update(`${parent}Phone`, e.target.value)} />
                </div>
              </div>
            ))}
            <div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-label text-muted">Guardian</p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Input label="Name" value={form.guardianName} onChange={(e) => update("guardianName", e.target.value)} />
                <Input label="Relation" value={form.guardianRelation} onChange={(e) => update("guardianRelation", e.target.value)} />
                <Input label="Phone" value={form.guardianPhone} onChange={(e) => update("guardianPhone", e.target.value)} />
              </div>
            </div>
          </div>
        )}

        {tab === "medical" && (
          <div className="grid grid-cols-1 gap-4">
            <Textarea label="Medical Conditions" rows={3} value={form.medicalConditions} onChange={(e) => update("medicalConditions", e.target.value)} placeholder="e.g. Asthma, none" />
            <Textarea label="Allergies" rows={3} value={form.allergies} onChange={(e) => update("allergies", e.target.value)} placeholder="e.g. Peanuts, penicillin" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Emergency Contact Name" value={form.emergencyContactName} onChange={(e) => update("emergencyContactName", e.target.value)} />
              <Input label="Emergency Contact Phone" value={form.emergencyContactPhone} onChange={(e) => update("emergencyContactPhone", e.target.value)} />
            </div>
          </div>
        )}

        {tab === "transport" && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select label="Transport Mode" placeholder="Select" options={TRANSPORT_MODES} value={form.transportMode} onChange={(e) => update("transportMode", e.target.value)} />
            <Input label="Bus Route" value={form.busRoute} onChange={(e) => update("busRoute", e.target.value)} placeholder="e.g. Route 4 — Lekki" />
            <Textarea label="Home Address" rows={3} value={form.address} onChange={(e) => update("address", e.target.value)} containerClassName="sm:col-span-2" />
          </div>
        )}
      </form>
    </Drawer>
  );
}
