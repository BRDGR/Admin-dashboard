import { apiRequest } from "@http/api-client";
import { withSearchParams } from "@http/url";
import {
  createEmptyPagination,
  type ApiEnvelope,
  type Pagination,
} from "@/lib/types/common.types";
import type { AdminUser } from "@features/users/types/users.types";
import type {
  OrganizationRecord,
  Organization,
} from "@features/organizations/types/organizations.types";
import type { PartnerProfile } from "@features/partners/types/partners.types";
import { listOrganizations } from "@features/organizations/api/organizations.api";
import { listUsers } from "@features/users/api/users.api";
import type {
  ClientsResponse,
  AdminClientRecord,
  AdminClientOrganization,
} from "../types/clients.types";

const CLIENTS_ENDPOINTS = {
  LIST: "/admin/clients",
  DETAIL: (clientId: string) => `/admin/clients/${encodeURIComponent(clientId)}`,
  DELETE: (clientUserId: string) =>
    `/admin/clients/${encodeURIComponent(clientUserId)}`,
} as const;

interface RawClientItem {
  id?: string;
  user?: AdminUser;
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: AdminUser["role"];
  isActive?: boolean;
  emailVerifiedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
  organization?: AdminClientOrganization | null;
  organizations?: AdminClientOrganization[];
  partnerProfile?: PartnerProfile | null;
}

interface RawClientsPayload {
  clients?: RawClientItem[];
  records?: RawClientItem[];
  partners?: RawClientItem[];
  users?: RawClientItem[];
  client?: RawClientItem;
  pagination?: Pagination;
}

function mapOrg(rec: OrganizationRecord | Organization): AdminClientOrganization {
  const o = "organization" in rec ? rec.organization : rec;
  return {
    id: o.id,
    name: o.name,
    companyType: o.companyType ?? null,
    country: o.country ?? null,
    website: o.website ?? null,
    status: o.status ?? null,
    isVerified: o.isVerified ?? null,
    role: "owner",
    createdAt: o.createdAt ?? null,
  };
}

function findMatchingOrgs(
  orgRecords: OrganizationRecord[],
  userId?: string,
  email?: string
): AdminClientOrganization[] {
  if (!orgRecords.length) return [];
  const cleanEmail = email?.trim().toLowerCase();
  return orgRecords
    .filter((rec) => {
      const ownerId = rec.owner?.id;
      const ownerEmail = rec.owner?.email?.trim().toLowerCase();
      return (
        Boolean(ownerId && userId && ownerId === userId) ||
        Boolean(ownerEmail && cleanEmail && ownerEmail === cleanEmail)
      );
    })
    .map(mapOrg);
}

function normalizeClientItem(
  item: RawClientItem,
  idx: number,
  orgRecords: OrganizationRecord[]
): AdminClientRecord {
  const user: AdminUser = item.user ?? {
    id: item.id ?? `user-${idx}`,
    firstName: item.firstName ?? "",
    lastName: item.lastName ?? "",
    email: item.email ?? "",
    role: item.role ?? "client",
    isActive: item.isActive !== undefined ? item.isActive : true,
    emailVerifiedAt: item.emailVerifiedAt ?? null,
    createdAt: item.createdAt ?? new Date().toISOString(),
    updatedAt: item.updatedAt ?? new Date().toISOString(),
  };

  const matchedOrgs = findMatchingOrgs(orgRecords, user.id, user.email);
  const primaryOrg =
    item.organization ?? item.organizations?.[0] ?? matchedOrgs[0] ?? null;
  const allOrgs = item.organizations?.length
    ? item.organizations
    : matchedOrgs.length
    ? matchedOrgs
    : primaryOrg
    ? [primaryOrg]
    : [];

  return {
    id: item.user?.id ?? item.id ?? `client-${idx}`,
    user,
    organization: primaryOrg,
    organizations: allOrgs,
    partnerProfile: item.partnerProfile ?? null,
    createdAt:
      item.user?.createdAt ?? item.createdAt ?? new Date().toISOString(),
  };
}

/** GET /admin/clients */
export async function listClients(
  page = 1,
  limit = 20
): Promise<ClientsResponse> {
  const url = withSearchParams(CLIENTS_ENDPOINTS.LIST, { page, limit });

  const [res, orgsData] = await Promise.all([
    apiRequest<ApiEnvelope<RawClientsPayload>>(url, { silent404: true }),
    listOrganizations(1, 50).catch(() => null),
  ]);

  const orgRecords = orgsData?.organizations ?? [];

  if (res.ok && res.data) {
    const rawEnvelope = res.data as unknown as Record<string, unknown>;
    const rawData =
      (res.data.data as RawClientsPayload | RawClientItem[] | undefined) ??
      (rawEnvelope as unknown as RawClientsPayload);

    const rawList: RawClientItem[] = Array.isArray(rawData)
      ? rawData
      : rawData.clients ??
        rawData.records ??
        rawData.partners ??
        rawData.users ??
        [];

    const clients = rawList.map((item, idx) =>
      normalizeClientItem(item, idx, orgRecords)
    );
    const pagination =
      (!Array.isArray(rawData) ? rawData.pagination : undefined) ??
      (rawEnvelope.pagination as Pagination | undefined) ??
      createEmptyPagination(page, clients.length);

    return { clients, pagination };
  }

  if (res.status === 404) {
    const usersData = await listUsers({ page, limit });
    const clientUsers = usersData.users.filter((u) => u.role === "client");
    const clients = clientUsers.map((u, idx) =>
      normalizeClientItem(
        { id: u.id, user: u, createdAt: u.createdAt },
        idx,
        orgRecords
      )
    );
    return {
      clients,
      pagination: createEmptyPagination(page, clients.length),
    };
  }

  throw new Error(res.error ?? "Failed to load clients");
}

/** GET /admin/clients/{clientId} */
export async function getClient(
  clientId: string
): Promise<AdminClientRecord | null> {
  const [res, orgsData] = await Promise.all([
    apiRequest<ApiEnvelope<RawClientsPayload>>(
      CLIENTS_ENDPOINTS.DETAIL(clientId)
    ),
    listOrganizations(1, 50).catch(() => null),
  ]);

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load client profile");
  }

  const orgRecords = orgsData?.organizations ?? [];
  const rawPayload = res.data?.data;
  if (!rawPayload) return null;

  const rawItem =
    (rawPayload.client as RawClientItem | undefined) ??
    (rawPayload as unknown as RawClientItem);

  return normalizeClientItem(rawItem, 0, orgRecords);
}

/** DELETE /admin/clients/{clientUserId} */
export async function deleteClient(
  clientUserId: string
): Promise<{ success: boolean }> {
  const res = await apiRequest<ApiEnvelope<{ success: boolean }>>(
    CLIENTS_ENDPOINTS.DELETE(clientUserId),
    { method: "DELETE" }
  );

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to delete client account");
  }

  return { success: true };
}
