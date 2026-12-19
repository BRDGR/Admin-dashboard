import type { Metadata } from "next";
import { StaffDirectoryWorkspace } from "@features/staff/components/StaffDirectoryWorkspace";

export const metadata: Metadata = { title: "Staff — Admin Directory" };

export default function StaffPage() {
  return <StaffDirectoryWorkspace />;
}
