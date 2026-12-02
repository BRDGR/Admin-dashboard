import { apiRequest } from "@http/api-client";
import type { ApiEnvelope } from "@/lib/types/common.types";
import type { StaffMember } from "@features/staff/types/staff.types";
import type {
  AdminProfileResponse,
  AdminAvatarUpdateResult,
} from "../types/admin-profile.types";

const ADMIN_PROFILE_ENDPOINTS = {
  GET: "/admins/profile",
  UPLOAD_IMAGE: "/admins/upload-image",
  REMOVE_IMAGE: "/admins/remove-image",
} as const;

export function normalizeStaffAvatar(member: StaffMember): StaffMember {
  const resolvedAvatar = member.avatarUrl ?? member.imageUrl ?? null;
  return {
    ...member,
    avatarUrl: resolvedAvatar,
    imageUrl: resolvedAvatar,
  };
}

function unwrapStaffProfile(rawPayload: unknown): StaffMember | null {
  if (!rawPayload || typeof rawPayload !== "object") return null;
  const envelope = rawPayload as Record<string, unknown>;
  const data = (envelope.data as Record<string, unknown> | undefined) ?? envelope;
  const candidate =
    (data.user as StaffMember | undefined) ??
    (data.admin as StaffMember | undefined) ??
    (envelope.user as StaffMember | undefined) ??
    (envelope.admin as StaffMember | undefined) ??
    (typeof data.id === "string" ? (data as unknown as StaffMember) : null);
  return candidate ? normalizeStaffAvatar(candidate) : null;
}

/** GET /admins/profile */
export async function getAdminProfile(): Promise<StaffMember> {
  const res = await apiRequest<ApiEnvelope<AdminProfileResponse>>(
    ADMIN_PROFILE_ENDPOINTS.GET
  );
  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load admin profile");
  }

  const profile = unwrapStaffProfile(res.data);
  if (!profile) {
    throw new Error("Admin profile payload was empty");
  }
  return profile;
}

/** PATCH /admins/upload-image */
export async function uploadAdminImage(
  file: File
): Promise<AdminAvatarUpdateResult> {
  const formData = new FormData();
  formData.append("image", file);

  const res = await apiRequest<ApiEnvelope<AdminAvatarUpdateResult>>(
    ADMIN_PROFILE_ENDPOINTS.UPLOAD_IMAGE,
    {
      method: "PATCH",
      body: formData,
    }
  );

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to upload profile photo");
  }

  const data = res.data?.data ?? {};
  return {
    user: data.user ? normalizeStaffAvatar(data.user) : undefined,
    imageUrl:
      data.imageUrl ?? data.user?.imageUrl ?? data.user?.avatarUrl ?? null,
  };
}

/** PATCH /admins/remove-image */
export async function removeAdminImage(): Promise<AdminAvatarUpdateResult> {
  const res = await apiRequest<ApiEnvelope<AdminAvatarUpdateResult>>(
    ADMIN_PROFILE_ENDPOINTS.REMOVE_IMAGE,
    {
      method: "PATCH",
    }
  );

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to remove profile photo");
  }

  const data = res.data?.data ?? {};
  return {
    user: data.user ? normalizeStaffAvatar(data.user) : undefined,
    imageUrl: null,
  };
}
