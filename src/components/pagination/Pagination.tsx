"use client";

import { usePagination } from "@/hooks/use-pagination";
import { useMemo, useEffect } from "react";

interface PaginationProps {
  total: number;
  page?: number;
  onPageChange?: (page: number) => void;
  limit?: number;
  search?: string;
  onSearchChange?: (search: string) => void;
  onFilterChange?: (filters: {
    page: number;
    limit: number;
    search?: string;
  }) => void;
}

export const Pagination = ({
  total,
  page,
  onPageChange,
  limit: limitProp,
  search,
  onSearchChange,
  onFilterChange,
}: PaginationProps) => {
  const {
    page: hookPage,
    setPage,
    limit: hookLimit,
    setLimit,
    totalPages,
    searchQuery,
    hasPrevPage,
    hasNextPage,
    displayedItems,
    updateSearch,
  } = usePagination({
    totalItems: total,
    defaultLimit: limitProp || 10,
    defaultPage: page || 1,
    search: search || "",
    onFilterChange,
  });

  // Sync page state with parent if controlled
  useEffect(() => {
    if (onPageChange) {
      setPage(page || 1);
    }
  }, [page, setPage, onPageChange]);

  // Debounce search
  useEffect(() => {
    updateSearch(search || "");
  }, [search, updateSearch]);

  const pageNumbers = useMemo(() => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const half = 2;
    let start = Math.max(1, hookPage - half);
    let end = Math.min(totalPages, hookPage + half);

    if (start === 1 && end < totalPages) {
      end = Math.min(totalPages, start + 4);
    }
    if (end === totalPages && start > 1) {
      start = Math.max(1, end - 4);
    }

    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }, [totalPages, hookPage]);

  const goToPage = (pageNum: number) => {
    const clamped = Math.max(1, Math.min(pageNum, totalPages));
    setPage(clamped);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 border border-border">
      <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
        <div className="text-sm text-foreground">
          Showing {displayedItems} of {total} items
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => goToPage(hookPage - 1)}
            disabled={!hasPrevPage}
            className="rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-accent disabled:opacity-50 disabled:pointer-events-none"
          >
            Previous
          </button>

          <div className="flex gap-1">
            {pageNumbers.map((pageNum) => (
              <button
                key={pageNum}
                onClick={() => goToPage(pageNum)}
                disabled={hookPage === pageNum}
                className={`
                  rounded-md border border-border px-3 py-1.5 text-sm font-medium
                  ${hookPage === pageNum ? "bg-primary text-primary-foreground" : "hover:bg-accent"}
                `}
              >
                {pageNum}
              </button>
            ))}
          </div>

          <button
            onClick={() => goToPage(hookPage + 1)}
            disabled={!hasNextPage}
            className="rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-accent disabled:opacity-50 disabled:pointer-events-none"
          >
            Next
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <label className="text-xs text-muted-foreground">Items per page:</label>
        <select
          value={hookLimit}
          onChange={(e) => {
            const newLimit = Number(e.target.value);
            setLimit(newLimit);
          }}
          className="rounded-md border border-border px-2 py-1 text-sm"
        >
          <option value={10}>10</option>
          <option value={25}>25</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
        </select>
      </div>
    </div>
  );
};