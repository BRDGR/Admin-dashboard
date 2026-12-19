import type { StaffMember } from "@features/staff/types/staff.types";

export interface AdminProfileResponse {
  user?: StaffMember;
  admin?: StaffMember;
}

export interface AdminAvatarUpdateResult {
  user?: StaffMember;
  imageUrl?: string | null;
}
