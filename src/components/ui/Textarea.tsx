import { forwardRef, useId, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { FieldShell } from "./Input";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  containerClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, hint, containerClassName, className, id, required, rows = 4, ...props },
  ref,
) {
  const autoId = useId();
  const taId = id ?? autoId;
  return (
    <FieldShell
      label={label}
      error={error}
      hint={hint}
      required={required}
      htmlFor={taId}
      className={containerClassName}
    >
      <textarea
        ref={ref}
        id={taId}
        rows={rows}
        className={cn("field resize-y leading-relaxed", error && "field-error", className)}
        {...props}
      />
    </FieldShell>
  );
});
