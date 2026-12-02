import { apiRequest } from "@http/api-client";
import { withSearchParams } from "@http/url";
import { createEmptyPagination, type ApiEnvelope } from "@/lib/types/common.types";
import { normalizeStaffAvatar } from "@features/account-settings/api/admin-profile.api";
import type {
  StaffMember,
  StaffResponse,
  CreateStaffPayload,
} from "../types/staff.types";

const STAFF_ENDPOINTS = {
  LIST: "/admins/staff",
  CREATE: "/admins/staff",
  DETAIL: (staffId: string) => `/admins/staff/${encodeURIComponent(staffId)}`,
} as const;

interface RawStaffWrapper {
  staff: {
    id: string;
    role: StaffMember["role"];
    createdAt: string;
    updatedAt: string;
  };
  user: StaffMember;
}

function unwrapStaffList(raw: unknown): StaffMember[] {
  if (!raw || typeof raw !== "object") return [];
  const data = raw as {
    staff?: StaffMember[];
    staffs?: RawStaffWrapper[];
  };

  if (Array.isArray(data.staffs)) {
    return data.staffs.map(({ staff, user }) =>
      normalizeStaffAvatar({
        ...user,
        staffRecordId: staff.id,
        staffRole: staff.role,
        role: user.role ?? staff.role,
        updatedAt: staff.updatedAt ?? user.updatedAt,
      })
    );
  }

  if (Array.isArray(data.staff)) {
    return data.staff.map(normalizeStaffAvatar);
  }

  return [];
}

/** GET /admins/staff */
export async function listStaff(page = 1, limit = 20): Promise<StaffResponse> {
  const url = withSearchParams(STAFF_ENDPOINTS.LIST, { page, limit });
  const res = await apiRequest<ApiEnvelope<StaffResponse>>(url);

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load staff directory");
  }

  const rawData = res.data?.data;
  const staff = unwrapStaffList(rawData);
  return {
    staff,
    pagination: rawData?.pagination ?? createEmptyPagination(page, staff.length),
  };
}

/** GET /admins/staff/{staffId} */
export async function getStaffMember(
  staffId: string
): Promise<StaffMember | null> {
  const res = await apiRequest<
    ApiEnvelope<{
      staff?:
        | StaffMember
        | { id: string; role: StaffMember["role"]; updatedAt?: string };
      user?: StaffMember;
    }>
  >(STAFF_ENDPOINTS.DETAIL(staffId));

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load staff member details");
  }

  const raw = res.data?.data;
  if (!raw) return null;

  if (raw.user && raw.staff && "role" in raw.staff && !("email" in raw.staff)) {
    return normalizeStaffAvatar({
      ...raw.user,
      staffRecordId: raw.staff.id,
      staffRole: raw.staff.role,
      updatedAt: raw.staff.updatedAt ?? raw.user.updatedAt,
    });
  }

  const member =
    (raw.staff && "email" in raw.staff ? raw.staff : undefined) ??
    raw.user ??
    (raw as unknown as StaffMember);

  return member?.id ? normalizeStaffAvatar(member) : null;
}

/** POST /admins/staff */
export async function createStaff(
  payload: CreateStaffPayload
): Promise<StaffMember | null> {
  const res = await apiRequest<
    ApiEnvelope<{ staff?: StaffMember; user?: StaffMember }>
  >(STAFF_ENDPOINTS.CREATE, {
    method: "POST",
    body: payload,
  });

  if (!res.ok || res.error) {
    const msg =
      res.status === 409
        ? "A staff account with this email already exists."
        : (res.error ?? "Failed to create staff member");
    throw new Error(msg);
  }

  const member = res.data?.data?.staff ?? res.data?.data?.user ?? null;
  return member ? normalizeStaffAvatar(member) : null;
}
