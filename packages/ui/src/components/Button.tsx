import * as React from "react";
import { Loader2 } from "lucide-react";

export type ButtonVariant =
  | "default"
  | "primary"
  | "destructive"
  | "danger"
  | "outline"
  | "secondary"
  | "success"
  | "quiet";

export type ButtonSize = "default" | "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
  default: "bg-primary-dark text-white hover:bg-primary shadow-soft",
  primary: "bg-primary-dark text-white hover:bg-primary shadow-soft",
  destructive: "bg-danger text-white hover:bg-danger-text shadow-soft",
  danger: "bg-danger text-white hover:bg-danger-text shadow-soft",
  outline: "border border-border bg-white text-navy hover:bg-page",
  secondary: "border border-border bg-white text-navy hover:bg-page",
  success: "bg-success text-white hover:bg-success-text shadow-soft",
  quiet: "bg-primary-soft text-primary-dark hover:bg-primary/15",
};

const sizeStyles: Record<ButtonSize, string> = {
  default: "h-10 px-4 text-sm",
  sm: "h-9 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-6 text-base",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "default",
      size = "default",
      isLoading = false,
      disabled,
      children,
      ...props
    },
    ref,
  ) => (
    <button
      ref={ref}
      className={[
        "inline-flex items-center justify-center gap-2 rounded-[10px] font-semibold transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 focus-visible:ring-offset-white",
        "disabled:pointer-events-none disabled:opacity-50",
        variantStyles[variant],
        sizeStyles[size],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...props}
    >
      {isLoading && (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      )}
      {children}
    </button>
  ),
);

Button.displayName = "Button";
