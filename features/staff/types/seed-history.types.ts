import type { Pagination } from "@/lib/types/common.types";

export interface SeedHistoryRecord {
  id: number | string;
  name: string;
  version?: number;
  executedAt: string;
  [key: string]: unknown;
}

export interface SeedHistoryResponse {
  history: SeedHistoryRecord[];
  pagination?: Pagination;
}
