import * as React from "react";

export type BadgeVariant =
  | "default"
  | "neutral"
  | "primary"
  | "accent"
  | "success"
  | "warning"
  | "error"
  | "danger"
  | "info";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: "sm" | "md";
}

const variantStyles: Record<BadgeVariant, string> = {
  default: "bg-page text-slate",
  neutral: "bg-page text-slate",
  primary: "bg-primary-soft text-primary-dark",
  accent: "bg-accent-soft text-accent-dark",
  success: "bg-success-soft text-success-text",
  warning: "bg-warning-soft text-warning-text",
  error: "bg-danger-soft text-danger-text",
  danger: "bg-danger-soft text-danger-text",
  info: "bg-info-soft text-info-text",
};

const dotStyles: Record<BadgeVariant, string> = {
  default: "bg-muted",
  neutral: "bg-muted",
  primary: "bg-primary",
  accent: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-danger",
  danger: "bg-danger",
  info: "bg-info",
};

const sizeStyles = {
  sm: "px-2.5 py-0.5 text-xs",
  md: "px-3 py-1 text-sm",
};

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "default", size = "sm", children, ...props }, ref) => (
    <span
      ref={ref}
      className={[
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full font-medium",
        variantStyles[variant],
        sizeStyles[size],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      <span
        className={["h-1.5 w-1.5 shrink-0 rounded-full", dotStyles[variant]].join(
          " ",
        )}
        aria-hidden="true"
      />
      {children}
    </span>
  ),
);

Badge.displayName = "Badge";

export interface StatusBadgeProps extends Omit<BadgeProps, "variant"> {
  status: string;
}

const statusMap: Record<string, { variant: BadgeVariant; label: string }> = {
  pending: { variant: "warning", label: "Pending" },
  "in progress": { variant: "info", label: "In progress" },
  completed: { variant: "success", label: "Completed" },
  cancelled: { variant: "error", label: "Cancelled" },
  canceled: { variant: "error", label: "Canceled" },
  paid: { variant: "success", label: "Paid" },
  "partially paid": { variant: "warning", label: "Partially paid" },
  unpaid: { variant: "error", label: "Unpaid" },
  waiting: { variant: "warning", label: "Waiting" },
  open: { variant: "info", label: "Open" },
  booked: { variant: "info", label: "Booked" },
  scheduled: { variant: "info", label: "Scheduled" },
  "checked in": { variant: "success", label: "Checked in" },
  active: { variant: "success", label: "Active" },
  vacant: { variant: "success", label: "Vacant" },
  occupied: { variant: "error", label: "Occupied" },
};

function normalizeStatus(status: string): string {
  return status.trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ");
}

export function StatusBadge({
  status,
  size = "sm",
  className,
  ...props
}: StatusBadgeProps) {
  const normalized = normalizeStatus(status);
  const mapped = statusMap[normalized];
  const fallbackLabel = normalized
    ? normalized.charAt(0).toUpperCase() + normalized.slice(1)
    : "Unknown";

  return (
    <Badge
      variant={mapped?.variant ?? "neutral"}
      size={size}
      className={className}
      {...props}
    >
      {mapped?.label ?? fallbackLabel}
    </Badge>
  );
}
