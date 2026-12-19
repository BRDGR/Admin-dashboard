import type { Pagination } from "@/lib/types/common.types";

export type ContactStatus =
  | "new"
  | "contacted"
  | "qualified"
  | "unqualified"
  | "converted";

export interface DirectoryContactNotes {
  priority?: "high" | "medium" | "low";
  memo?: string;
  initialContactDate?: string;
  interests?: string[];
  [key: string]: unknown;
}

export interface DirectoryContact {
  id: string;
  name: string;
  email: string;
  source: string;
  status: ContactStatus;
  notes?: DirectoryContactNotes;
  createdAt: string;
  updatedAt: string;
  addedBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

export interface DirectoryContactsResponse {
  contacts: DirectoryContact[];
  pagination?: Pagination;
}

export interface CreateContactPayload {
  name: string;
  email: string;
  source: string;
  status?: ContactStatus;
  notes?: Record<string, unknown>;
}
