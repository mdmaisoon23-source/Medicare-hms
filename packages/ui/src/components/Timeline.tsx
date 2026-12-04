import * as React from "react";
import { Check, Circle } from "lucide-react";

export type TimelineItem = {
  title: string;
  time?: string;
  description?: string;
  icon?: React.ReactNode;
  status?: "done" | "current" | "pending";
};

export interface TimelineProps {
  items: TimelineItem[];
  className?: string;
}

const statusStyles: Record<
  NonNullable<TimelineItem["status"]>,
  string
> = {
  done: "border-success/20 bg-success-soft text-success-text",
  current: "border-accent/30 bg-accent-soft text-accent-dark ring-2 ring-accent/20",
  pending: "border-border bg-page text-muted",
};

function TimelineIcon({ item }: { item: TimelineItem }) {
  if (item.icon) return <>{item.icon}</>;
  if (item.status === "done") {
    return <Check className="h-4 w-4" aria-hidden="true" />;
  }
  return <Circle className="h-3.5 w-3.5" aria-hidden="true" />;
}

export function Timeline({ items, className }: TimelineProps) {
  return (
    <ol className={["relative", className].filter(Boolean).join(" ")}>
      {items.map((item, index) => {
        const status = item.status ?? "pending";
        const isLast = index === items.length - 1;

        return (
          <li key={`${item.title}-${index}`} className="relative flex gap-4 pb-6 last:pb-0">
            {!isLast && (
              <span
                className="absolute bottom-0 left-[15px] top-8 w-px bg-border"
                aria-hidden="true"
              />
            )}
            <span
              className={[
                "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border",
                statusStyles[status],
              ].join(" ")}
            >
              <TimelineIcon item={item} />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="text-sm font-semibold text-navy">{item.title}</p>
                {item.time && (
                  <span className="text-xs font-medium text-muted">
                    {item.time}
                  </span>
                )}
              </div>
              {item.description && (
                <p className="mt-1 text-sm text-slate">{item.description}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
