import * as React from "react";
import {
  CircleCheck,
  CircleExclamationPoint,
  Info,
  X,
} from "lucide-react";

export type AlertVariant =
  | "default"
  | "success"
  | "warning"
  | "error"
  | "destructive"
  | "info";

export interface AlertProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  variant?: AlertVariant;
  title?: React.ReactNode;
  description?: React.ReactNode;
  onDismiss?: () => void;
  action?: React.ReactNode;
}

const variantStyles: Record<AlertVariant, string> = {
  default: "border-border bg-white text-navy",
  success: "border-success/20 bg-success-soft text-success-text",
  warning: "border-warning/20 bg-warning-soft text-warning-text",
  error: "border-danger/20 bg-danger-soft text-danger-text",
  destructive: "border-danger/20 bg-danger-soft text-danger-text",
  info: "border-info/20 bg-info-soft text-info-text",
};

const iconStyles: Record<AlertVariant, string> = {
  default: "bg-page text-slate",
  success: "bg-white/70 text-success",
  warning: "bg-white/70 text-warning",
  error: "bg-white/70 text-danger",
  destructive: "bg-white/70 text-danger",
  info: "bg-white/70 text-info",
};

function AlertIcon({ variant }: { variant: AlertVariant }) {
  if (variant === "success") {
    return <CircleCheck className="h-4 w-4" aria-hidden="true" />;
  }
  if (
    variant === "error" ||
    variant === "destructive" ||
    variant === "warning"
  ) {
    return <CircleExclamationPoint className="h-4 w-4" aria-hidden="true" />;
  }
  return <Info className="h-4 w-4" aria-hidden="true" />;
}

export function Alert({
  variant = "default",
  title,
  description,
  onDismiss,
  action,
  children,
  className,
  ...props
}: AlertProps) {
  const body = description ?? children;

  return (
    <div
      role="alert"
      className={[
        "flex items-start gap-3 rounded-2xl border p-4",
        variantStyles[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      <span
        className={[
          "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
          iconStyles[variant],
        ].join(" ")}
      >
        <AlertIcon variant={variant} />
      </span>
      <div className="min-w-0 flex-1">
        {title && <h3 className="text-sm font-semibold">{title}</h3>}
        {body && (
          <div className={["text-sm opacity-80", title ? "mt-1" : ""].join(" ")}>
            {body}
          </div>
        )}
        {action && <div className="mt-3">{action}</div>}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss alert"
          className="-mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] opacity-60 transition-opacity hover:bg-white/60 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
