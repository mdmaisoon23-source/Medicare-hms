import * as React from "react";

interface SkeletonLoaderProps {
  height?: number;
  width?: number | string;
  className?: string;
}

export function SkeletonLoader({
  height = 16,
  width = "100%",
  className,
}: SkeletonLoaderProps) {
  return (
    <div
      className={[
        "animate-pulse rounded-[10px] bg-border",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ height, width }}
      aria-hidden="true"
    />
  );
}

type SkeletonVariant = "text" | "card" | "row" | "avatar" | "chart";

interface SkeletonProps {
  variant?: SkeletonVariant;
  count?: number;
  lines?: number;
  className?: string;
}

function TextSkeleton({ lines = 1 }: { lines?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: Math.max(1, lines) }).map((_, index) => (
        <div
          key={index}
          className={[
            "h-3 animate-pulse rounded-full bg-border",
            index === lines - 1 && lines > 1 ? "w-3/5" : "w-full",
          ].join(" ")}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

function RowSkeleton() {
  return (
    <div className="flex items-center gap-3">
      <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-border" />
      <div className="flex-1 space-y-2">
        <div className="h-3 w-2/5 animate-pulse rounded-full bg-border" />
        <div className="h-3 w-3/5 animate-pulse rounded-full bg-border" />
      </div>
    </div>
  );
}

export function Skeleton({
  variant = "text",
  count = 1,
  lines = 1,
  className,
}: SkeletonProps) {
  const items = Array.from({ length: Math.max(1, count) });

  if (variant === "text") {
    return (
      <div className={["space-y-3", className].filter(Boolean).join(" ")}>
        {items.map((_, index) => (
          <TextSkeleton key={index} lines={lines} />
        ))}
      </div>
    );
  }

  if (variant === "row") {
    return (
      <div className={["space-y-4", className].filter(Boolean).join(" ")}>
        {items.map((_, index) => (
          <RowSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (variant === "avatar") {
    return (
      <div className={["flex items-center gap-3", className].filter(Boolean).join(" ")}>
        {items.map((_, index) => (
          <div
            key={index}
            className="h-12 w-12 animate-pulse rounded-full bg-border"
            aria-hidden="true"
          />
        ))}
      </div>
    );
  }

  if (variant === "chart") {
    return (
      <div className={["space-y-4", className].filter(Boolean).join(" ")}>
        {items.map((_, index) => (
          <div
            key={index}
            className="flex h-52 items-end gap-3 rounded-2xl border border-border bg-white p-5"
            aria-hidden="true"
          >
            {[40, 65, 50, 80, 55, 70, 45].map((height, barIndex) => (
              <div
                key={barIndex}
                className="flex-1 animate-pulse rounded-t-[6px] bg-border"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={["space-y-4", className].filter(Boolean).join(" ")}>
      {items.map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-border bg-white p-5"
          aria-hidden="true"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-border" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-1/3 rounded-full bg-border" />
              <div className="h-6 w-1/2 rounded-full bg-border" />
            </div>
          </div>
          <div className="mt-4 h-3 w-2/3 rounded-full bg-border" />
        </div>
      ))}
    </div>
  );
}
