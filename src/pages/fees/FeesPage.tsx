import { useState } from "react";
import { CircleDollarSign, Plus, Receipt, Search, Wallet } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { CreateFeeModal } from "@/components/fees/CreateFeeModal";
import { RecordPaymentDrawer } from "@/components/fees/RecordPaymentDrawer";
import {
  Button,
  Card,
  DataTable,
  EmptyState,
  ErrorState,
  IconButton,
  Pagination,
  Select,
  StatusBadge,
  type Column,
} from "@/components/ui";
import { feeService } from "@/services/feeService";
import { classService } from "@/services/classService";
import { useAsync, useDebouncedValue } from "@/lib/hooks";
import { useAuth } from "@/context/AuthContext";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Fee } from "@/types";

function SummaryCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: string;
  icon: typeof Wallet;
  color: string;
}) {
  return (
    <Card className="flex items-center gap-4 p-4">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: `${color}1A`, color }}>
        <Icon size={22} />
      </span>
      <div>
        <p className="text-xl font-extrabold tracking-tight" style={{ color }}>
          {value}
        </p>
        <p className="text-[12px] font-medium text-muted">{label}</p>
      </div>
    </Card>
  );
}

const STATUS_OPTIONS = [
  { value: "", label: "All Status" },
  { value: "paid", label: "Paid" },
  { value: "partial", label: "Partial" },
  { value: "pending", label: "Pending" },
  { value: "overdue", label: "Overdue" },
  { value: "waived", label: "Waived" },
];

export default function FeesPage() {
  const { hasRole } = useAuth();
  const isAdmin = hasRole("admin");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);

  const [createOpen, setCreateOpen] = useState(false);
  const [payingFee, setPayingFee] = useState<Fee | null>(null);

  const { data: classData } = useAsync(() => (isAdmin ? classService.all() : Promise.resolve([])), []);
  const { data: summary, reload: reloadSummary } = useAsync(
    () => (isAdmin ? feeService.summary() : Promise.resolve(null)),
    [],
  );
  const { data, loading, error, reload } = useAsync(
    () =>
      feeService.list({
        page,
        limit,
        search: debouncedSearch || undefined,
        status: status || undefined,
      }),
    [page, limit, debouncedSearch, status],
  );

  function reloadAll() {
    reload();
    reloadSummary();
  }

  const columns: Column<Fee>[] = [
    ...(isAdmin
      ? [
          {
            key: "studentName",
            header: "Student",
            render: (f: Fee) => (
              <div>
                <p className="font-semibold text-ink">{f.studentName}</p>
                {f.admissionNumber && <p className="font-mono text-[12px] text-muted">{f.admissionNumber}</p>}
              </div>
            ),
          } as Column<Fee>,
        ]
      : []),
    { key: "feeType", header: "Type", render: (f) => f.feeType },
    { key: "receiptNumber", header: "Receipt No.", render: (f) => <span className="font-mono text-[13px]">{f.receiptNumber || "—"}</span> },
    { key: "amount", header: "Amount", render: (f) => formatCurrency(f.amount - f.discount + f.fine) },
    { key: "paidAmount", header: "Paid", render: (f) => formatCurrency(f.paidAmount) },
    {
      key: "balance",
      header: "Balance",
      render: (f) => <span className={f.balance > 0 ? "font-semibold text-error" : "text-ink"}>{formatCurrency(f.balance)}</span>,
    },
    { key: "status", header: "Status", render: (f) => <StatusBadge status={f.status} dot={false} /> },
    { key: "dueDate", header: "Due Date", render: (f) => formatDate(f.dueDate) },
    ...(isAdmin
      ? [
          {
            key: "actions",
            header: "",
            align: "right",
            render: (f: Fee) =>
              f.balance > 0 && f.status !== "waived" ? (
                <IconButton icon={<Wallet size={16} />} label="Record payment" tone="gold" onClick={() => setPayingFee(f)} />
              ) : (
                <span className="text-[12px] font-medium text-success">Settled</span>
              ),
          } as Column<Fee>,
        ]
      : []),
  ];

  const meta = data?.meta;

  return (
    <div>
      <PageHeader
        title="Fees"
        description={isAdmin ? "Invoice students, record payments, and track collections." : "Your fee invoices and payment history."}
        actions={
          isAdmin && (
            <Button leftIcon={<Plus size={18} />} onClick={() => setCreateOpen(true)}>
              Create Fee
            </Button>
          )
        }
      />

      {/* Summary cards (admin) */}
      {isAdmin && summary && (
        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard label="Total Collected" value={formatCurrency(summary.totalCollected)} icon={Wallet} color="#16A34A" />
          <SummaryCard label="Total Pending" value={formatCurrency(summary.totalPending)} icon={CircleDollarSign} color="#F0A500" />
          <SummaryCard label="Total Overdue" value={formatCurrency(summary.totalOverdue)} icon={Receipt} color="#DC2626" />
          <SummaryCard label="Paid Invoices" value={String(summary.paidCount)} icon={CircleDollarSign} color="#1877F2" />
        </div>
      )}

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
              placeholder="Search by student or receipt…"
              className="field pl-10"
            />
          </div>
          <Select
            options={STATUS_OPTIONS}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            containerClassName="sm:w-44"
          />
        </div>

        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <>
            <DataTable
              columns={columns}
              data={data?.items ?? []}
              rowKey={(f) => f.id}
              loading={loading}
              emptyState={
                <EmptyState
                  icon={<Receipt size={26} />}
                  title="No fee records"
                  description={isAdmin ? "Create a fee invoice to get started." : "You have no fee invoices yet."}
                  action={isAdmin ? <Button leftIcon={<Plus size={18} />} onClick={() => setCreateOpen(true)}>Create Fee</Button> : undefined}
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

      {isAdmin && (
        <CreateFeeModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onSaved={reloadAll}
          classes={classData ?? []}
        />
      )}

      <RecordPaymentDrawer
        key={payingFee?.id ?? "none"}
        fee={payingFee}
        onClose={() => setPayingFee(null)}
        onSaved={reloadAll}
      />
    </div>
  );
}
