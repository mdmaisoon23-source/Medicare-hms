import * as React from "react";

interface TableProps extends React.HTMLAttributes<HTMLTableElement> {
  children?: React.ReactNode;
}

export function Table({ className, children, ...props }: TableProps) {
  return (
    <div className="overflow-x-auto">
      <table
        className={["w-full text-left border-collapse", className].filter(Boolean).join(" ")}
        {...props}
      >
        {children}
      </table>
    </div>
  );
}

export function TableHeader({ children }: { children?: React.ReactNode }) {
  return <thead className="border-b border-gray-200">{children}</thead>;
}

export function TableRow({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <tr className={["border-b border-gray-100", className].filter(Boolean).join(" ")}>{children}</tr>;
}

export function TableCell({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <td className={["py-3 px-4 text-gray-900", className].filter(Boolean).join(" ")}>{children}</td>;
}

export function TableHead({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <th className={["py-3 px-4 text-left font-medium text-gray-600", className].filter(Boolean).join(" ")}>{children}</th>;
}
