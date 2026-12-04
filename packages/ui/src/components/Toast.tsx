import * as React from "react";
import {
  CircleCheck,
  CircleExclamationPoint,
  Info,
  X,
} from "lucide-react";

type ToastVariant =
  | "default"
  | "destructive"
  | "success"
  | "error"
  | "info";

interface ToastProps {
  id: string;
  title: string;
  description?: string;
  variant?: ToastVariant;
  onClose: () => void;
}

const variantStyles: Record<ToastVariant, string> = {
  default: "border-border bg-white text-navy",
  destructive: "border-danger/20 bg-danger-soft text-danger-text",
  error: "border-danger/20 bg-danger-soft text-danger-text",
  success: "border-success/20 bg-success-soft text-success-text",
  info: "border-info/20 bg-info-soft text-info-text",
};

const iconStyles: Record<ToastVariant, string> = {
  default: "bg-page text-slate",
  destructive: "bg-white/70 text-danger",
  error: "bg-white/70 text-danger",
  success: "bg-white/70 text-success",
  info: "bg-white/70 text-info",
};

function ToastIcon({ variant }: { variant: ToastVariant }) {
  if (variant === "success") {
    return <CircleCheck className="h-4 w-4" aria-hidden="true" />;
  }
  if (variant === "destructive" || variant === "error") {
    return <CircleExclamationPoint className="h-4 w-4" aria-hidden="true" />;
  }
  return <Info className="h-4 w-4" aria-hidden="true" />;
}

export function Toast({
  title,
  description,
  variant = "default",
  onClose,
}: ToastProps) {
  return (
    <div
      className={[
        "flex items-start gap-3 rounded-2xl border p-4 shadow-lg",
        variantStyles[variant],
      ].join(" ")}
      role="alert"
    >
      <span
        className={[
          "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
          iconStyles[variant],
        ].join(" ")}
      >
        <ToastIcon variant={variant} />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold">{title}</h3>
        {description && (
          <p className="mt-1 text-sm opacity-80">{description}</p>
        )}
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="-mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] opacity-60 transition-opacity hover:bg-white/60 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

interface ToastContainerProps {
  toasts: ToastProps[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  return (
    <div className="pointer-events-none fixed right-0 top-0 z-50 flex w-full max-w-sm flex-col gap-2 p-4">
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto w-full">
          <Toast {...toast} onClose={() => onDismiss(toast.id)} />
        </div>
      ))}
    </div>
  );
}
