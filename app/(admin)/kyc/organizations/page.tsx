import type { Metadata } from "next";
import { OrgKycWorkspace } from "@features/kyc/components/OrgKycWorkspace";

export const metadata: Metadata = { title: "KYC Vault — Organization KYC" };

export default function OrganizationKycPage() {
  return <OrgKycWorkspace />;
}
