import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems?: number;
  pageSize?: number;
  className?: string;
}

type PageItem = number | "ellipsis";

function getPageItems(page: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set<number>([1, totalPages, page - 1, page, page + 1]);
  const sorted = Array.from(pages)
    .filter((value) => value >= 1 && value <= totalPages)
    .sort((a, b) => a - b);

  const items: PageItem[] = [];
  let previous = 0;

  for (const value of sorted) {
    if (previous && value - previous > 1) {
      items.push("ellipsis");
    }
    items.push(value);
    previous = value;
  }

  return items;
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  totalItems,
  pageSize,
  className,
}: PaginationProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const currentPage = Math.min(Math.max(1, page), safeTotalPages);
  const items = getPageItems(currentPage, safeTotalPages);

  const effectivePageSize =
    pageSize ??
    (totalItems ? Math.max(1, Math.ceil(totalItems / safeTotalPages)) : undefined);

  const start =
    totalItems && effectivePageSize
      ? Math.min((currentPage - 1) * effectivePageSize + 1, totalItems)
      : undefined;
  const end =
    totalItems && effectivePageSize
      ? Math.min(currentPage * effectivePageSize, totalItems)
      : undefined;

  const summary =
    start !== undefined && end !== undefined && totalItems !== undefined
      ? `Showing ${start}-${end} of ${totalItems} records`
      : `Page ${currentPage} of ${safeTotalPages}`;

  const goTo = (next: number) => {
    if (next < 1 || next > safeTotalPages || next === currentPage) return;
    onPageChange(next);
  };

  return (
    <div
      className={[
        "flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <p className="text-muted">{summary}</p>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => goTo(currentPage - 1)}
          disabled={currentPage <= 1}
          className="inline-flex h-8 items-center gap-1 rounded-[10px] border border-border bg-white px-2.5 text-xs font-semibold text-slate transition-colors hover:bg-page disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Previous
        </button>

        {items.map((item, index) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${index}`}
              className="inline-flex h-8 w-8 items-center justify-center text-xs font-semibold text-muted"
              aria-hidden="true"
            >
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => goTo(item)}
              aria-current={item === currentPage ? "page" : undefined}
              className={[
                "inline-flex h-8 min-w-8 items-center justify-center rounded-[10px] px-2 text-xs font-semibold transition-colors",
                item === currentPage
                  ? "bg-accent-soft text-accent-dark"
                  : "border border-transparent text-slate hover:border-border hover:bg-page",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {item}
            </button>
          ),
        )}

        <button
          type="button"
          onClick={() => goTo(currentPage + 1)}
          disabled={currentPage >= safeTotalPages}
          className="inline-flex h-8 items-center gap-1 rounded-[10px] border border-border bg-white px-2.5 text-xs font-semibold text-slate transition-colors hover:bg-page disabled:pointer-events-none disabled:opacity-40"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
