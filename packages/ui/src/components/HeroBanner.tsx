import * as React from "react";
import { Plus } from "lucide-react";

export interface HeroBannerProps {
  label: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
  children?: React.ReactNode;
}

export function HeroBanner({
  label,
  title,
  subtitle,
  actionLabel,
  onAction,
  className,
  children,
}: HeroBannerProps) {
  return (
    <section
      className={[
        "relative overflow-hidden rounded-2xl bg-gradient-to-br from-hero-from to-hero-to p-6 text-white sm:p-8",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border border-white/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-16 h-96 w-96 rounded-full border border-white/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-4 top-0 h-[28rem] w-[28rem] rounded-full border border-white/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-16 top-1/2 hidden -translate-y-1/2 sm:block"
      >
        <span className="absolute left-1/2 top-0 h-32 w-px -translate-x-1/2 bg-white/10" />
        <span className="absolute left-1/2 top-16 h-px w-32 -translate-x-1/2 bg-white/10" />
      </div>

      <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">
            {label}
          </p>
          <h2 className="mt-2 text-2xl font-bold leading-tight text-white sm:text-3xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
              {subtitle}
            </p>
          )}
        </div>

        {actionLabel && (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-navy shadow-sm transition-colors hover:bg-white/90 focus:outline-none focus:ring-2 focus:ring-white/60"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {actionLabel}
          </button>
        )}
      </div>

      {children && <div className="relative z-10 mt-6">{children}</div>}
    </section>
  );
}
