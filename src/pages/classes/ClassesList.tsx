import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CalendarRange, DoorOpen, Pencil, Plus, Search, Trash2, UserCircle, Users } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { ClassFormModal } from "@/components/classes/ClassFormModal";
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  ProgressBar,
  Select,
  SkeletonCard,
  StatusBadge,
} from "@/components/ui";
import { classService } from "@/services/classService";
import { teacherService } from "@/services/teacherService";
import { useAsync, useDebouncedValue } from "@/lib/hooks";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { apiMessage } from "@/lib/api";
import type { SchoolClass } from "@/types";

export default function ClassesList() {
  const { hasRole } = useAuth();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const canManage = hasRole("admin");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SchoolClass | null>(null);
  const [deleting, setDeleting] = useState<SchoolClass | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { data: teacherData } = useAsync(() => teacherService.list({ limit: 100 }), []);
  const teachers = teacherData?.items ?? [];

  const { data, loading, error, reload } = useAsync(
    () => classService.list({ limit: 100, search: debouncedSearch || undefined, status: status || undefined }),
    [debouncedSearch, status],
  );

  useEffect(() => {
    if (params.get("new") === "1" && canManage) {
      openAdd();
      params.delete("new");
      setParams(params, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openAdd() {
    setEditing(null);
    setModalOpen(true);
  }
  function openEdit(c: SchoolClass) {
    setEditing(c);
    setModalOpen(true);
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await classService.remove(deleting.id);
      toast.success(`${deleting.name} deleted.`);
      setDeleting(null);
      reload();
    } catch (err) {
      toast.error(apiMessage(err, "Could not delete class."));
    } finally {
      setDeleteLoading(false);
    }
  }

  const classes = data?.items ?? [];

  return (
    <div>
      <PageHeader
        title="Classes"
        description="Set up classes, track capacity, and assign class teachers."
        actions={
          canManage && (
            <Button leftIcon={<Plus size={18} />} onClick={openAdd}>
              Add Class
            </Button>
          )
        }
      />

      {/* Filters */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search classes…"
            className="field pl-10"
          />
        </div>
        <Select
          options={[
            { value: "", label: "All Status" },
            { value: "active", label: "Active" },
            { value: "inactive", label: "Inactive" },
            { value: "archived", label: "Archived" },
          ]}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          containerClassName="sm:w-44"
        />
      </div>

      {error ? (
        <Card>
          <ErrorState message={error} onRetry={reload} />
        </Card>
      ) : loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : classes.length === 0 ? (
        <Card>
          <EmptyState
            icon={<CalendarRange size={26} />}
            title="No classes yet"
            description={search || status ? "Try adjusting your filters." : "Create your first class to begin enrolling students."}
            action={canManage && !search && !status ? <Button leftIcon={<Plus size={18} />} onClick={openAdd}>Add Class</Button> : undefined}
          />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {classes.map((c) => {
            const ratio = c.capacity > 0 ? c.currentStrength / c.capacity : 0;
            const full = c.currentStrength >= c.capacity;
            const seatsLeft = Math.max(c.capacity - c.currentStrength, 0);
            return (
              <Card key={c.id} className="flex flex-col p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-bold tracking-tight text-ink">{c.name}</h3>
                    <div className="mt-1.5 flex items-center gap-2">
                      <Badge tone="navy" className="font-mono">
                        {c.code}
                      </Badge>
                      {full && <Badge tone="error">Full</Badge>}
                    </div>
                  </div>
                  <StatusBadge status={c.status} />
                </div>

                <div className="mt-4 flex items-center gap-4 text-[13px] text-muted">
                  <span className="flex items-center gap-1.5">
                    <CalendarRange size={14} /> {c.academicYear}
                  </span>
                  {c.classroom && (
                    <span className="flex items-center gap-1.5">
                      <DoorOpen size={14} /> {c.classroom}
                    </span>
                  )}
                </div>

                {/* Capacity */}
                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-[12px]">
                    <span className="flex items-center gap-1.5 font-medium text-muted">
                      <Users size={14} /> Capacity
                    </span>
                    <span className="font-semibold text-ink">
                      {c.currentStrength}
                      <span className="text-muted">/{c.capacity}</span>
                      <span className="ml-1 text-muted">· {seatsLeft} left</span>
                    </span>
                  </div>
                  <ProgressBar value={c.currentStrength} max={c.capacity} color={full ? "#DC2626" : ratio >= 0.85 ? "#D97706" : "#F0A500"} />
                </div>

                {/* Class teacher */}
                <div className="mt-4 flex items-center gap-2 border-t border-line pt-4 text-sm">
                  <UserCircle size={18} className="text-primary" />
                  <span className="text-muted">Class Teacher:</span>
                  <span className="font-medium text-ink">{c.classTeacherName || "Unassigned"}</span>
                </div>

                {/* Actions */}
                <div className="mt-4 flex items-center gap-2">
                  <Link to={`/students?classId=${c.id}`} className="flex-1">
                    <Button variant="subtle" size="sm" fullWidth leftIcon={<Users size={16} />}>
                      View Students
                    </Button>
                  </Link>
                  {canManage && (
                    <>
                      <Button variant="outline" size="sm" onClick={() => openEdit(c)} aria-label="Edit">
                        <Pencil size={16} />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setDeleting(c)} aria-label="Delete" className="text-error hover:bg-red-50">
                        <Trash2 size={16} />
                      </Button>
                    </>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <ClassFormModal
        key={editing?.id ?? "new"}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={reload}
        cls={editing}
        teachers={teachers}
      />

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={deleteLoading}
        title="Delete class?"
        message={`This will permanently remove ${deleting?.name}. Students must be reassigned first.`}
      />
    </div>
  );
}
