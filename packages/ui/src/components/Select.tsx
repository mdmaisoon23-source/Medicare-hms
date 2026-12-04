import * as React from "react";
import { ChevronDown } from "lucide-react";
import { Label } from "./Label";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, hint, required, id, children, ...props }, ref) => {
    const generatedId = React.useId();
    const selectId = id ?? generatedId;

    return (
      <div className="mb-4">
        {label && (
          <Label htmlFor={selectId} required={required}>
            {label}
          </Label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            required={required}
            aria-invalid={error ? true : undefined}
            className={[
              "flex h-11 w-full appearance-none rounded-[10px] border bg-white px-3.5 py-2 pr-10 text-sm text-navy shadow-sm transition-colors",
              "focus-visible:outline-none focus-visible:ring-2",
              "disabled:cursor-not-allowed disabled:opacity-50",
              error
                ? "border-danger focus-visible:border-danger focus-visible:ring-danger/20"
                : "border-border focus-visible:border-primary focus-visible:ring-primary/25",
              className,
            ]
              .filter(Boolean)
              .join(" ")}
            {...props}
          >
            {children}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
        </div>
        {error ? (
          <p className="mt-1.5 text-xs font-medium text-danger-text">{error}</p>
        ) : hint ? (
          <p className="mt-1.5 text-xs text-muted">{hint}</p>
        ) : null}
      </div>
    );
  },
);

Select.displayName = "Select";
