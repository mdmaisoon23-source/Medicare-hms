import * as React from "react";
import { CircleExclamationPoint, RefreshCw, X } from "lucide-react";

interface ErrorAlertProps {
  message: string;
  onDismiss?: () => void;
  title?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorAlert({
  message,
  onDismiss,
  title,
  onRetry,
  className,
}: ErrorAlertProps) {
  return (
    <div
      role="alert"
      className={[
        "flex items-start gap-3 rounded-2xl border border-danger/20 bg-danger-soft p-4",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/70 text-danger">
        <CircleExclamationPoint className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        {title && (
          <h3 className="text-sm font-semibold text-danger-text">{title}</h3>
        )}
        <p
          className={[
            "text-sm text-danger-text",
            title ? "mt-1" : "",
          ].join(" ")}
        >
          {message}
        </p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-[10px] border border-danger/30 bg-white px-3 text-xs font-semibold text-danger-text transition-colors hover:bg-danger-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/30"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Try again
          </button>
        )}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error"
          className="-mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] text-danger/70 transition-colors hover:bg-white/60 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/30"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
