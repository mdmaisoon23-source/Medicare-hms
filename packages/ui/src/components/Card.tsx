import * as React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  header?: React.ReactNode;
  footer?: React.ReactNode;
}

export function Card({ className, children, header, footer, ...props }: CardProps) {
  return (
    <div
      className={["rounded-xl border bg-white text-gray-900 shadow-sm", className].filter(Boolean).join(" ")}
      {...props}
    >
      {header && <div className="border-b px-4 py-3">{header}</div>}
      <div className="p-4">{children}</div>
      {footer && <div className="border-t px-4 py-3">{footer}</div>}
    </div>
  );
}
