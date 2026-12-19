export interface Pagination {
  currentPage: number;
  nextPage: number | null;
  prevPage: number | null;
  hasNext: boolean;
  hasPrev: boolean;
  totalPages: number;
  totalRecords: number;
}

export interface ApiEnvelope<T> {
  error: boolean;
  message: string;
  data: T;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: Pagination;
}

export function createEmptyPagination(page = 1, totalRecords = 0): Pagination {
  return {
    currentPage: page,
    nextPage: null,
    prevPage: null,
    hasNext: false,
    hasPrev: false,
    totalPages: 1,
    totalRecords,
  };
}
