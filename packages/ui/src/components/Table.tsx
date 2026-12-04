import * as React from "react";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  children?: React.ReactNode;
}

export function Table({ className, children, ...props }: TableProps) {
  return (
    <div className="w-full overflow-x-auto">
      <table
        className={["w-full border-collapse text-left text-sm", className]
          .filter(Boolean)
          .join(" ")}
        {...props}
      >
        {children}
      </table>
    </div>
  );
}

export type TableHeaderProps = React.HTMLAttributes<HTMLTableSectionElement>;

export function TableHeader({ className, children, ...props }: TableHeaderProps) {
  return (
    <thead
      className={["border-b border-border bg-page/60", className]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </thead>
  );
}

export type TableRowProps = React.HTMLAttributes<HTMLTableRowElement>;

export function TableRow({ className, children, ...props }: TableRowProps) {
  return (
    <tr
      className={[
        "border-b border-border/70 transition-colors last:border-0 hover:bg-page/70",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </tr>
  );
}

export type TableCellProps = React.TdHTMLAttributes<HTMLTableCellElement>;

export function TableCell({ className, children, ...props }: TableCellProps) {
  return (
    <td
      className={["px-4 py-3.5 align-middle text-sm text-slate", className]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </td>
  );
}

export interface TableHeadProps
  extends React.ThHTMLAttributes<HTMLTableCellElement> {
  sortable?: boolean;
  sortDirection?: "asc" | "desc" | null;
  onSort?: () => void;
}

export function TableHead({
  className,
  children,
  sortable,
  sortDirection,
  onSort,
  ...props
}: TableHeadProps) {
  const sortableHeader = sortable || Boolean(onSort);
  const icon = sortDirection === "asc" ? (
    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
  ) : sortDirection === "desc" ? (
    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
  ) : sortableHeader ? (
    <ChevronsUpDown className="h-3.5 w-3.5" aria-hidden="true" />
  ) : null;

  return (
    <th
      className={[
        "px-4 py-3 text-left text-xs font-semibold text-muted",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-sort={
        sortDirection === "asc"
          ? "ascending"
          : sortDirection === "desc"
            ? "descending"
            : sortableHeader
              ? "none"
              : undefined
      }
      {...props}
    >
      {sortableHeader ? (
        <button
          type="button"
          onClick={onSort}
          className="inline-flex items-center gap-1.5 text-left font-semibold transition-colors hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
        >
          {children}
          {icon}
        </button>
      ) : (
        <>
          {children}
          {icon}
        </>
      )}
    </th>
  );
}
