import { apiRequest } from "@http/api-client";
import { withSearchParams } from "@http/url";
import type { ApiEnvelope } from "@/lib/types/common.types";
import type {
  DirectoryContactsResponse,
  DirectoryContact,
  CreateContactPayload,
} from "../types/directory-contacts.types";

const DIRECTORY_CONTACTS_ENDPOINTS = {
  LIST: "/admin/directory-contacts",
  CREATE: "/admin/directory-contacts",
  DETAIL: (contactId: string) =>
    `/admin/directory-contacts/${encodeURIComponent(contactId)}`,
  UPDATE: (contactId: string) =>
    `/admin/directory-contacts/${encodeURIComponent(contactId)}`,
  DELETE: (contactId: string) =>
    `/admin/directory-contacts/${encodeURIComponent(contactId)}`,
} as const;

interface RawWrappedContact {
  contact: DirectoryContact;
  addedBy?: DirectoryContact["addedBy"];
}

function unwrapContactItem(
  item: DirectoryContact | RawWrappedContact
): DirectoryContact {
  if ("contact" in item && item.contact) {
    return {
      ...item.contact,
      addedBy: item.addedBy ?? item.contact.addedBy,
    };
  }
  return item as DirectoryContact;
}

/** GET /admin/directory-contacts */
export async function listDirectoryContacts(params?: {
  page?: number;
  limit?: number;
}): Promise<DirectoryContactsResponse> {
  const url = withSearchParams(DIRECTORY_CONTACTS_ENDPOINTS.LIST, {
    page: params?.page ?? 1,
    limit: params?.limit ?? 20,
  });

  const res = await apiRequest<ApiEnvelope<DirectoryContactsResponse>>(url);
  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load directory contacts");
  }

  const raw = res.data?.data;
  const rawContacts = (raw?.contacts ?? []) as Array<
    DirectoryContact | RawWrappedContact
  >;
  return {
    contacts: rawContacts.map(unwrapContactItem),
    pagination: raw?.pagination,
  };
}

/** GET /admin/directory-contacts/{contactId} */
export async function getDirectoryContact(
  contactId: string
): Promise<DirectoryContact | null> {
  const res = await apiRequest<
    ApiEnvelope<DirectoryContact | RawWrappedContact>
  >(DIRECTORY_CONTACTS_ENDPOINTS.DETAIL(contactId));

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load directory contact details");
  }

  const raw = res.data?.data;
  return raw ? unwrapContactItem(raw) : null;
}

/** POST /admin/directory-contacts */
export async function createDirectoryContact(
  payload: CreateContactPayload
): Promise<DirectoryContact | null> {
  const res = await apiRequest<
    ApiEnvelope<DirectoryContact | RawWrappedContact>
  >(DIRECTORY_CONTACTS_ENDPOINTS.CREATE, {
    method: "POST",
    body: payload,
  });

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to create directory contact");
  }

  return res.data?.data ? unwrapContactItem(res.data.data) : null;
}

/** PATCH /admin/directory-contacts/{contactId} */
export async function updateDirectoryContact(params: {
  contactId: string;
  payload: Partial<CreateContactPayload>;
}): Promise<DirectoryContact | null> {
  const res = await apiRequest<
    ApiEnvelope<DirectoryContact | RawWrappedContact>
  >(DIRECTORY_CONTACTS_ENDPOINTS.UPDATE(params.contactId), {
    method: "PATCH",
    body: params.payload,
  });

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to update directory contact");
  }

  return res.data?.data ? unwrapContactItem(res.data.data) : null;
}

/** DELETE /admin/directory-contacts/{contactId} */
export async function deleteDirectoryContact(
  contactId: string
): Promise<{ success: boolean }> {
  const res = await apiRequest<ApiEnvelope<{ success: boolean }>>(
    DIRECTORY_CONTACTS_ENDPOINTS.DELETE(contactId),
    { method: "DELETE" }
  );

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to delete directory contact");
  }

  return { success: true };
}
