import * as React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  header?: React.ReactNode;
  footer?: React.ReactNode;
}

export function Card({ className, children, header, footer, ...props }: CardProps) {
  const hasCustomPadding = className
    ? /(^|\s)p[trblxy]?-/.test(className)
    : false;

  return (
    <div
      className={[
        "rounded-2xl border border-border bg-white text-navy shadow-soft",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {header && (
        <div className="border-b border-border px-5 py-4 sm:px-6">{header}</div>
      )}
      <div className={hasCustomPadding ? undefined : "p-5 sm:p-6"}>
        {children}
      </div>
      {footer && (
        <div className="border-t border-border px-5 py-4 sm:px-6">{footer}</div>
      )}
    </div>
  );
}
