import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Pencil, Plus, Search, Trash2, UserCog } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { TeacherFormDrawer } from "@/components/teachers/TeacherFormDrawer";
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
import { DEPARTMENTS } from "@/lib/constants";
import { teacherService } from "@/services/teacherService";
import { useAsync, useDebouncedValue } from "@/lib/hooks";
import { useToast } from "@/context/ToastContext";
import { apiMessage } from "@/lib/api";
import { avatarHue, formatDate } from "@/lib/utils";
import type { Teacher } from "@/types";

export default function TeachersList() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState<{ by: string; order: "asc" | "desc" }>({ by: "firstName", order: "asc" });
  const debouncedSearch = useDebouncedValue(search, 300);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Teacher | null>(null);
  const [deleting, setDeleting] = useState<Teacher | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { data, loading, error, reload } = useAsync(
    () =>
      teacherService.list({
        page,
        limit,
        search: debouncedSearch || undefined,
        department: department || undefined,
        status: status || undefined,
        sortBy: sort.by,
        sortOrder: sort.order,
      }),
    [page, limit, debouncedSearch, department, status, sort.by, sort.order],
  );

  useEffect(() => {
    if (params.get("new") === "1") {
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
  function openEdit(t: Teacher) {
    setEditing(t);
    setDrawerOpen(true);
  }
  function toggleSort(key: string) {
    setSort((s) => (s.by === key ? { by: key, order: s.order === "asc" ? "desc" : "asc" } : { by: key, order: "asc" }));
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await teacherService.remove(deleting.id);
      toast.success(`${deleting.firstName} ${deleting.lastName} removed.`);
      setDeleting(null);
      reload();
    } catch (err) {
      toast.error(apiMessage(err, "Could not delete teacher."));
    } finally {
      setDeleteLoading(false);
    }
  }

  const columns: Column<Teacher>[] = [
    {
      key: "firstName",
      header: "Teacher",
      sortable: true,
      render: (t) => (
        <div className="flex items-center gap-3">
          <Avatar name={`${t.firstName} ${t.lastName}`} size="sm" color={avatarHue(t.id)} />
          <div>
            <p className="font-semibold text-ink">
              {t.firstName} {t.lastName}
            </p>
            <p className="text-[12px] text-muted">{t.email}</p>
          </div>
        </div>
      ),
    },
    { key: "employeeId", header: "Employee ID", sortable: true, render: (t) => <span className="font-mono text-[13px]">{t.employeeId}</span> },
    { key: "designation", header: "Designation", render: (t) => t.designation },
    { key: "department", header: "Department", render: (t) => t.department },
    { key: "qualification", header: "Qualification", render: (t) => t.qualification },
    { key: "joiningDate", header: "Joined", sortable: true, render: (t) => formatDate(t.joiningDate) },
    { key: "status", header: "Status", render: (t) => <StatusBadge status={t.status} /> },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (t) => (
        <div className="flex items-center justify-end gap-1">
          <IconButton icon={<Pencil size={16} />} label="Edit" tone="gold" onClick={() => openEdit(t)} />
          <IconButton icon={<Trash2 size={16} />} label="Delete" tone="danger" onClick={() => setDeleting(t)} />
        </div>
      ),
    },
  ];

  const meta = data?.meta;

  return (
    <div>
      <PageHeader
        title="Teachers"
        description="Manage staff records, designations, and qualifications."
        actions={
          <Button leftIcon={<Plus size={18} />} onClick={openAdd}>
            Add Teacher
          </Button>
        }
      />

      <Card>
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name or employee ID…"
              className="field pl-10"
            />
          </div>
          <Select
            options={[{ value: "", label: "All Departments" }, ...DEPARTMENTS.map((d) => ({ value: d, label: d }))]}
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setPage(1);
            }}
            containerClassName="sm:w-48"
          />
          <Select
            options={[
              { value: "", label: "All Status" },
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
              { value: "on_leave", label: "On Leave" },
              { value: "suspended", label: "Suspended" },
            ]}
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
              rowKey={(t) => t.id}
              loading={loading}
              sort={sort}
              onSortChange={toggleSort}
              emptyState={
                <EmptyState
                  icon={<UserCog size={26} />}
                  title="No teachers found"
                  description={search || department || status ? "Try adjusting your filters." : "Add your first teacher to get started."}
                  action={!search && !department && !status ? <Button leftIcon={<Plus size={18} />} onClick={openAdd}>Add Teacher</Button> : undefined}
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

      <TeacherFormDrawer
        key={editing?.id ?? "new"}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onSaved={reload}
        teacher={editing}
      />

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={deleteLoading}
        title="Delete teacher?"
        message={`This will permanently remove ${deleting?.firstName} ${deleting?.lastName} from staff records.`}
      />
    </div>
  );
}
