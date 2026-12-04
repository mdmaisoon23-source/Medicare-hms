import * as React from "react";

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: React.ReactNode;
  error?: string;
  hint?: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const generatedId = React.useId();
    const checkboxId = id ?? generatedId;

    return (
      <div className={["mb-4", className].filter(Boolean).join(" ")}>
        <div className="flex items-start gap-2.5">
          <input
            ref={ref}
            id={checkboxId}
            type="checkbox"
            aria-invalid={error ? true : undefined}
            className={[
              "mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-border text-primary accent-primary",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25 focus-visible:ring-offset-0",
              "disabled:cursor-not-allowed disabled:opacity-50",
            ].join(" ")}
            {...props}
          />
          {label && (
            <label
              htmlFor={checkboxId}
              className="cursor-pointer text-sm text-slate"
            >
              {label}
            </label>
          )}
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

Checkbox.displayName = "Checkbox";
