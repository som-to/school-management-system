import { RotateCw, ServerCrash } from "lucide-react";
import { Button } from "./Button";

export function ErrorState({
  message,
  onRetry,
  title = "Couldn't load data",
}: {
  message?: string | null;
  onRetry?: () => void;
  title?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-error">
        <ServerCrash size={28} />
      </span>
      <h3 className="mt-4 text-base font-semibold text-ink">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted">
        {message ?? "Something went wrong while loading this content."}
      </p>
      {onRetry && (
        <Button variant="outline" className="mt-5" leftIcon={<RotateCw size={16} />} onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
