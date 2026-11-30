"use client";

import { useState, useEffect, useMemo } from "react";

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

interface UsePaginationOptions {
  /** Total number of items from the backend */
  totalItems: number;
  /** Items per page (default: 10, max: 100 to match backend) */
  defaultLimit?: number;
  /** Current page number (default: 1) */
  defaultPage?: number;
  /** Optional: search query to pass to backend */
  search?: string;
  /** Optional: callback when filters change */
  onFilterChange?: (filters: {
    page: number;
    limit: number;
    search?: string;
  }) => void;
}

/**
 * Custom hook for handling pagination state and calculations
 *
 * @param options.totalItems - Total number of items from backend
 * @param options.defaultLimit - Items per page (default: 10)
 * @param options.defaultPage - Current page (default: 1)
 * @param options.search - Optional search query
 * @returns Pagination state and helper functions
 */
export const usePagination = ({
  totalItems,
  defaultLimit = 10,
  defaultPage = 1,
  search = "",
  onFilterChange,
}: UsePaginationOptions) => {
  const [page, setPage] = useState(defaultPage);
  const [limit, setLimit] = useState(defaultLimit);
  const [searchQuery, setSearchQuery] = useState(search);

  // Calculate total pages based on total items and limit
  const totalPages = useMemo(() => {
    if (totalItems <= 0) return 1;
    return Math.ceil(totalItems / limit);
  }, [totalItems, limit]);

  // Calculate start and end indices for current page
  const startIndex = useMemo(() => {
    return (page - 1) * limit;
  }, [page, limit]);

  const endIndex = useMemo(() => {
    return startIndex + limit;
  }, [startIndex, limit]);

  // Calculate the range of page numbers to display (show 5 at a time)
  const visiblePageRange = useMemo(() => {
    const total = totalPages;
    if (total <= 5) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    // Show 5 page numbers at a time, centered around current page
    const half = 2;
    let start = Math.max(1, page - half);
    let end = Math.min(total, page + half);

    // Adjust if we're near the beginning
    if (start === 1 && end < total) {
      end = Math.min(total, start + 4);
    }
    // Adjust if we're near the end
    if (end === total && start > 1) {
      start = Math.max(1, end - 4);
    }

    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }, [totalPages, page]);

  // Update search query and trigger filter change callback
  const updateSearch = (newSearch: string) => {
    setSearchQuery(newSearch);
    onFilterChange?.({ page, limit, search: newSearch });
  };

  // Change page with bounds checking
  const goToPage = (targetPage: number) => {
    const clampedPage = Math.max(1, Math.min(targetPage, totalPages));
    if (clampedPage !== page) {
      setPage(clampedPage);
    }
  };

  // Next page
  const nextPage = () => {
    goToPage(page + 1);
  };

  // Previous page
  const prevPage = () => {
    goToPage(page - 1);
  };

  // First page
  const firstPage = () => {
    goToPage(1);
  };

  // Last page
  const lastPage = () => {
    goToPage(totalPages);
  };

  // Has previous page
  const hasPrevPage = useMemo(() => page > 1, [page]);

  // Has next page
  const hasNextPage = useMemo(() => page < totalPages, [page]);

  // Current page info display
  const startItem = useMemo(() => {
    if (totalItems === 0) return 0;
    return Math.min(startIndex + 1, totalItems);
  }, [startIndex, totalItems]);

  const endItem = useMemo(() => {
    if (totalItems === 0) return 0;
    return Math.min(endIndex, totalItems);
  }, [endIndex, totalItems]);

  // Total displayed items (could be different from totalItems if server filters)
  const displayedItems = useMemo(() => {
    if (totalItems <= 0) return 0;
    return Math.min(totalItems, totalPages * limit);
  }, [totalItems, totalPages, limit]);

  return {
    // State
    page,
    limit,
    totalPages,
    searchQuery,
    hasPrevPage,
    hasNextPage,
    startItem,
    endItem,
    displayedItems,
    totalItems,

    // Actions
    setPage,
    setLimit,
    setSearch: updateSearch,
    goToPage,
    nextPage,
    prevPage,
    firstPage,
    lastPage,
    updateSearch,

    // Calculations
    startIndex,
    endIndex,

    // Helpers
    isFirstPage: useMemo(() => page === 1, [page]),
    isLastPage: useMemo(() => page === totalPages, [page]),
  };
};

export type { PaginationMeta };