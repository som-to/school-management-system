import { FormEvent, useState } from "react";
import { Wallet } from "lucide-react";
import { Button, Drawer, Input, Select, StatusBadge } from "@/components/ui";
import { PAYMENT_MODES } from "@/lib/constants";
import { feeService } from "@/services/feeService";
import { useToast } from "@/context/ToastContext";
import { apiMessage } from "@/lib/api";
import { clamp, formatCurrency } from "@/lib/utils";
import type { Fee, PaymentMode } from "@/types";

function SummaryRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between py-1.5 text-sm">
      <span className="text-muted">{label}</span>
      <span className={strong ? "font-bold text-ink" : "font-medium text-ink"}>{value}</span>
    </div>
  );
}

export function RecordPaymentDrawer({
  fee,
  onClose,
  onSaved,
}: {
  fee: Fee | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [amount, setAmount] = useState("");
  const [mode, setMode] = useState<PaymentMode>("cash");
  const [txnId, setTxnId] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const payAmount = Number(amount) || 0;
  const newBalance = fee ? clamp(fee.balance - payAmount, 0, fee.balance) : 0;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!fee) return;
    if (payAmount <= 0) {
      setError("Enter a payment amount");
      return;
    }
    if (payAmount > fee.balance) {
      setError(`Amount cannot exceed the balance of ${formatCurrency(fee.balance)}`);
      return;
    }
    setSaving(true);
    try {
      await feeService.recordPayment(fee.id, { amount: payAmount, paymentMode: mode, transactionId: txnId || undefined });
      toast.success(`Payment of ${formatCurrency(payAmount)} recorded.`);
      onSaved();
      onClose();
    } catch (err) {
      toast.error(apiMessage(err, "Could not record payment."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Drawer
      open={!!fee}
      onClose={onClose}
      width={520}
      title="Record Payment"
      description={fee ? `${fee.studentName} · ${fee.feeType}` : undefined}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button variant="gold" onClick={handleSubmit} isLoading={saving} leftIcon={<Wallet size={16} />}>
            Record Payment
          </Button>
        </>
      }
    >
      {fee && (
        <div className="space-y-6">
          {/* Read-only summary */}
          <div className="rounded-xl border border-line bg-canvas p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-label text-muted">Fee Summary</span>
              <StatusBadge status={fee.status} dot={false} />
            </div>
            <SummaryRow label="Total Amount" value={formatCurrency(fee.amount - fee.discount + fee.fine)} />
            <SummaryRow label="Already Paid" value={formatCurrency(fee.paidAmount)} />
            <div className="my-1 border-t border-line" />
            <SummaryRow label="Outstanding Balance" value={formatCurrency(fee.balance)} strong />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Payment Amount (₦)"
              type="number"
              min={0}
              max={fee.balance}
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError("");
              }}
              error={error}
              placeholder={formatCurrency(fee.balance)}
              autoFocus
            />
            <Select label="Payment Mode" options={PAYMENT_MODES} value={mode} onChange={(e) => setMode(e.target.value as PaymentMode)} />
            <Input label="Transaction ID" value={txnId} onChange={(e) => setTxnId(e.target.value)} placeholder="Optional reference" className="font-mono" />

            <div className="flex items-center justify-between rounded-xl bg-primary-light px-4 py-3">
              <span className="text-[13px] font-medium text-primary">New Balance</span>
              <span className="text-lg font-bold text-primary">{formatCurrency(newBalance)}</span>
            </div>
          </form>
        </div>
      )}
    </Drawer>
  );
}
