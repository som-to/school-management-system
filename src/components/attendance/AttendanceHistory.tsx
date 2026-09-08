import { useState } from "react";
import { History, Search } from "lucide-react";
import {
  AttendanceBadge,
  Card,
  DataTable,
  EmptyState,
  ErrorState,
  Pagination,
  Select,
  type Column,
} from "@/components/ui";
import { classService } from "@/services/classService";
import { attendanceService } from "@/services/attendanceService";
import { useAsync, useDebouncedValue } from "@/lib/hooks";
import { formatDate } from "@/lib/utils";
import type { AttendanceRecord } from "@/types";

export function AttendanceHistory() {
  const [classId, setClassId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const debouncedSearch = useDebouncedValue(search, 300);

  const { data: classData } = useAsync(() => classService.all(), []);
  const classes = classData ?? [];

  const { data, loading, error, reload } = useAsync(
    () =>
      attendanceService.history({
        page,
        limit,
        classId: classId || undefined,
        search: debouncedSearch || undefined,
        dateFrom: from || undefined,
        dateTo: to || undefined,
      }),
    [page, limit, classId, debouncedSearch, from, to],
  );

  const columns: Column<AttendanceRecord>[] = [
    { key: "date", header: "Date", render: (r) => formatDate(r.date) },
    { key: "studentName", header: "Student", render: (r) => <span className="font-medium text-ink">{r.studentName}</span> },
    { key: "className", header: "Class", render: (r) => r.className || "—" },
    { key: "status", header: "Status", render: (r) => <AttendanceBadge status={r.status} /> },
    { key: "remarks", header: "Remarks", render: (r) => r.remarks || "—" },
    { key: "markedByName", header: "Marked By", align: "right", render: (r) => r.markedByName || "—" },
  ];

  const meta = data?.meta;

  return (
    <Card>
      <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by student…"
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
          containerClassName="lg:w-44"
        />
        <div className="flex items-center gap-2">
          <input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} className="field" aria-label="From date" />
          <span className="text-muted">–</span>
          <input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} className="field" aria-label="To date" />
        </div>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <>
          <DataTable
            columns={columns}
            data={data?.items ?? []}
            rowKey={(r) => r.id}
            loading={loading}
            emptyState={<EmptyState icon={<History size={26} />} title="No attendance history" description="Records will appear here once attendance is marked." />}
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
  );
}
