import { FormEvent, useMemo, useState } from "react";
import { Button, Input, Modal, Select } from "@/components/ui";
import { ACADEMIC_YEARS, SECTIONS } from "@/lib/constants";
import { classService } from "@/services/classService";
import { useToast } from "@/context/ToastContext";
import { apiMessage } from "@/lib/api";
import type { ClassInput, ClassStatus, SchoolClass, Teacher } from "@/types";

type FormShape = Record<string, string>;

const EMPTY: FormShape = {
  name: "",
  code: "",
  grade: "",
  section: "",
  academicYear: ACADEMIC_YEARS[1],
  capacity: "40",
  classTeacherId: "",
  classroom: "",
  status: "active",
};

function fromClass(c: SchoolClass): FormShape {
  return {
    name: c.name,
    code: c.code,
    grade: c.grade ?? "",
    section: c.section ?? "",
    academicYear: c.academicYear ?? ACADEMIC_YEARS[1],
    capacity: String(c.capacity ?? 40),
    classTeacherId: c.classTeacherId ?? "",
    classroom: c.classroom ?? "",
    status: c.status,
  };
}

export function ClassFormModal({
  open,
  onClose,
  onSaved,
  cls,
  teachers,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  cls: SchoolClass | null;
  teachers: Teacher[];
}) {
  const toast = useToast();
  const initial = useMemo(() => (cls ? fromClass(cls) : EMPTY), [cls]);
  const [form, setForm] = useState<FormShape>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  function update(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  }

  function validate() {
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = "Required";
    if (!form.code.trim()) next.code = "Required";
    if (!form.capacity || Number(form.capacity) <= 0) next.capacity = "Enter a valid capacity";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);

    const payload: ClassInput = {
      name: form.name.trim(),
      code: form.code.trim(),
      grade: form.grade,
      section: form.section,
      academicYear: form.academicYear,
      capacity: Number(form.capacity),
      classTeacherId: form.classTeacherId || null,
      classroom: form.classroom || null,
      status: form.status as ClassStatus,
    };

    try {
      if (cls) {
        await classService.update(cls.id, payload);
        toast.success("Class updated successfully.");
      } else {
        await classService.create(payload);
        toast.success("Class created successfully.");
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(apiMessage(err, "Could not save class."));
    } finally {
      setSaving(false);
    }
  }

  const teacherOptions = [
    { value: "", label: "Unassigned" },
    ...teachers.map((t) => ({ value: t.id, label: `${t.firstName} ${t.lastName}` })),
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={cls ? "Edit Class" : "Create Class"}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} isLoading={saving}>
            {cls ? "Save Changes" : "Create Class"}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Class Name" value={form.name} onChange={(e) => update("name", e.target.value)} error={errors.name} placeholder="e.g. JSS 2A" required />
        <Input label="Class Code" value={form.code} onChange={(e) => update("code", e.target.value)} error={errors.code} className="font-mono" placeholder="e.g. JSS2A" required />
        <Input label="Grade" value={form.grade} onChange={(e) => update("grade", e.target.value)} placeholder="e.g. JSS 2" />
        <Select label="Section" placeholder="Select" options={[...SECTIONS]} value={form.section} onChange={(e) => update("section", e.target.value)} />
        <Select label="Academic Year" options={[...ACADEMIC_YEARS]} value={form.academicYear} onChange={(e) => update("academicYear", e.target.value)} />
        <Input label="Capacity" type="number" min={1} value={form.capacity} onChange={(e) => update("capacity", e.target.value)} error={errors.capacity} required />
        <Select label="Class Teacher" options={teacherOptions} value={form.classTeacherId} onChange={(e) => update("classTeacherId", e.target.value)} />
        <Input label="Classroom" value={form.classroom} onChange={(e) => update("classroom", e.target.value)} placeholder="e.g. Block B, Room 7" />
        <Select
          label="Status"
          options={[
            { value: "active", label: "Active" },
            { value: "inactive", label: "Inactive" },
            { value: "archived", label: "Archived" },
          ]}
          value={form.status}
          onChange={(e) => update("status", e.target.value)}
          containerClassName="sm:col-span-2"
        />
      </form>
    </Modal>
  );
}
