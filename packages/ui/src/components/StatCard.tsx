import * as React from "react";

export interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon?: React.ReactNode;
}

const changeStyles = {
  positive: "bg-success-soft text-success-text",
  negative: "bg-danger-soft text-danger-text",
  neutral: "bg-page text-slate",
};

export function StatCard({
  title,
  value,
  change,
  changeType,
  icon,
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-white p-5 shadow-soft sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          {icon && (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
              {icon}
            </div>
          )}
          <p className="truncate text-sm font-medium text-muted">{title}</p>
        </div>
        {change && (
          <span
            className={[
              "inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-semibold",
              changeStyles[changeType ?? "neutral"],
            ].join(" ")}
          >
            {change}
          </span>
        )}
      </div>
      <div className="mt-4">
        <p className="text-3xl font-bold tracking-tight text-navy">{value}</p>
        {change && (
          <p className="mt-1 text-xs text-muted">vs. previous period</p>
        )}
      </div>
    </div>
  );
}
