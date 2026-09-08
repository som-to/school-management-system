import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Eye, Pencil, Plus, Search, Trash2, UserPlus } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { StudentFormDrawer } from "@/components/students/StudentFormDrawer";
import {
  Avatar,
  Button,
  Card,
  ConfirmDialog,
  DataTable,
  EmptyState,
  ErrorState,
  IconButton,
  Pagination,
  Select,
  StatusBadge,
  type Column,
} from "@/components/ui";
import { STUDENT_STATUSES } from "@/lib/constants";
import { studentService } from "@/services/studentService";
import { classService } from "@/services/classService";
import { useAsync, useDebouncedValue } from "@/lib/hooks";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { apiMessage } from "@/lib/api";
import { avatarHue, humanize } from "@/lib/utils";
import type { Student } from "@/types";

export default function StudentsList() {
  const { hasRole } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const canManage = hasRole("admin");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [classId, setClassId] = useState(params.get("classId") ?? "");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState<{ by: string; order: "asc" | "desc" }>({ by: "firstName", order: "asc" });
  const debouncedSearch = useDebouncedValue(search, 300);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [deleting, setDeleting] = useState<Student | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { data: classData } = useAsync(() => classService.all(), []);
  const classes = classData ?? [];

  const { data, loading, error, reload } = useAsync(
    () =>
      studentService.list({
        page,
        limit,
        search: debouncedSearch || undefined,
        classId: classId || undefined,
        status: status || undefined,
        sortBy: sort.by,
        sortOrder: sort.order,
      }),
    [page, limit, debouncedSearch, classId, status, sort.by, sort.order],
  );

  // Open the add drawer when navigated with ?new=1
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
    setDrawerOpen(true);
  }
  function openEdit(student: Student) {
    setEditing(student);
    setDrawerOpen(true);
  }
  function toggleSort(key: string) {
    setSort((s) => (s.by === key ? { by: key, order: s.order === "asc" ? "desc" : "asc" } : { by: key, order: "asc" }));
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await studentService.remove(deleting.id);
      toast.success(`${deleting.firstName} ${deleting.lastName} removed.`);
      setDeleting(null);
      reload();
    } catch (err) {
      toast.error(apiMessage(err, "Could not delete student."));
    } finally {
      setDeleteLoading(false);
    }
  }

  const columns: Column<Student>[] = [
    {
      key: "firstName",
      header: "Student",
      sortable: true,
      render: (s) => (
        <div className="flex items-center gap-3">
          <Avatar name={`${s.firstName} ${s.lastName}`} size="sm" color={avatarHue(s.id)} />
          <div>
            <p className="font-semibold text-ink">
              {s.firstName} {s.lastName}
            </p>
            <p className="text-[12px] text-muted">
              {[s.gender ? humanize(s.gender) : null, s.bloodGroup].filter(Boolean).join(" · ") || "—"}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "admissionNumber",
      header: "Admission No.",
      sortable: true,
      render: (s) => <span className="font-mono text-[13px] text-ink">{s.admissionNumber}</span>,
    },
    { key: "className", header: "Class", render: (s) => s.className || "—" },
    { key: "section", header: "Section", render: (s) => s.section || "—" },
    { key: "rollNumber", header: "Roll No.", render: (s) => s.rollNumber || "—" },
    { key: "fatherName", header: "Father's Name", render: (s) => s.fatherName || "—" },
    { key: "status", header: "Status", render: (s) => <StatusBadge status={s.status} /> },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (s) => (
        <div className="flex items-center justify-end gap-1">
          <IconButton icon={<Eye size={16} />} label="View" tone="primary" onClick={() => navigate(`/students/${s.id}`)} />
          {canManage && (
            <>
              <IconButton icon={<Pencil size={16} />} label="Edit" tone="gold" onClick={() => openEdit(s)} />
              <IconButton icon={<Trash2 size={16} />} label="Delete" tone="danger" onClick={() => setDeleting(s)} />
            </>
          )}
        </div>
      ),
    },
  ];

  const meta = data?.meta;

  return (
    <div>
      <PageHeader
        title="Students"
        description="Manage student admissions, profiles, and records."
        actions={
          canManage && (
            <Button leftIcon={<Plus size={18} />} onClick={openAdd}>
              Add Student
            </Button>
          )
        }
      />

      <Card>
        {/* Filters */}
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name or admission number…"
              className="field pl-10"
            />
          </div>
          <Select
            options={[{ value: "", label: "All Classes" }, ...classes.map((c) => ({ value: c.id, label: c.name }))]}
            value={classId}
            onChange={(e) => {
              setClassId(e.target.value);
              setPage(1);
            }}
            containerClassName="sm:w-44"
          />
          <Select
            options={[{ value: "", label: "All Status" }, ...STUDENT_STATUSES]}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            containerClassName="sm:w-40"
          />
        </div>

        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <>
            <DataTable
              columns={columns}
              data={data?.items ?? []}
              rowKey={(s) => s.id}
              loading={loading}
              sort={sort}
              onSortChange={toggleSort}
              onRowClick={(s) => navigate(`/students/${s.id}`)}
              emptyState={
                <EmptyState
                  icon={<UserPlus size={26} />}
                  title="No students found"
                  description={search || classId || status ? "Try adjusting your filters." : "Add your first student to get started."}
                  action={canManage && !search && !classId && !status ? <Button leftIcon={<Plus size={18} />} onClick={openAdd}>Add Student</Button> : undefined}
                />
              }
            />
            {meta && meta.total > 0 && (
              <Pagination
                page={meta.page}
                totalPages={meta.totalPages}
                total={meta.total}
                limit={limit}
                onPageChange={setPage}
                onLimitChange={(l) => {
                  setLimit(l);
                  setPage(1);
                }}
              />
            )}
          </>
        )}
      </Card>

      <StudentFormDrawer
        key={editing?.id ?? "new"}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onSaved={reload}
        student={editing}
        classes={classes}
      />

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={deleteLoading}
        title="Delete student?"
        message={`This will permanently remove ${deleting?.firstName} ${deleting?.lastName} and all associated records.`}
      />
    </div>
  );
}
