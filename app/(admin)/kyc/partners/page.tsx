import type { Metadata } from "next";
import { PartnerKycWorkspace } from "@features/kyc/components/PartnerKycWorkspace";

export const metadata: Metadata = { title: "KYC Vault — Partner KYC" };

export default function PartnerKycPage() {
  return <PartnerKycWorkspace />;
}
