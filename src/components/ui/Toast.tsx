import { createPortal } from "react-dom";
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from "lucide-react";
import type { ToastItem, ToastType } from "@/context/ToastContext";

const config: Record<ToastType, { icon: typeof Info; accent: string; iconColor: string }> = {
  success: { icon: CheckCircle2, accent: "border-l-success", iconColor: "text-success" },
  error: { icon: XCircle, accent: "border-l-error", iconColor: "text-error" },
  info: { icon: Info, accent: "border-l-primary", iconColor: "text-primary" },
  warning: { icon: AlertTriangle, accent: "border-l-gold", iconColor: "text-gold-dark" },
};

export function ToastViewport({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;
  return createPortal(
    <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-full max-w-sm flex-col gap-2.5">
      {toasts.map((toast) => {
        const { icon: Icon, accent, iconColor } = config[toast.type];
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex animate-slide-in-right items-start gap-3 rounded-xl border border-line border-l-4 bg-white px-4 py-3 shadow-lg ${accent}`}
            role="status"
          >
            <Icon size={20} className={`mt-0.5 shrink-0 ${iconColor}`} />
            <div className="min-w-0 flex-1">
              {toast.title && <p className="text-sm font-semibold text-ink">{toast.title}</p>}
              <p className="text-[13px] leading-snug text-muted">{toast.message}</p>
            </div>
            <button
              onClick={() => onDismiss(toast.id)}
              className="-mr-1 -mt-0.5 rounded-md p-1 text-muted transition-colors hover:bg-canvas hover:text-ink"
              aria-label="Dismiss"
            >
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>,
    document.body,
  );
}
