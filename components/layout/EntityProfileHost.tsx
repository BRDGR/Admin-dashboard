"use client";

import { useEntityProfile } from "@/context/EntityProfileContext";
import { OrganizationProfileModal } from "@features/organizations/modals/OrganizationProfileModal";
import { PartnerProfileModal } from "@features/partners/modals/PartnerProfileModal";

export function EntityProfileHost() {
  const {
    activeTarget,
    hasBack,
    goBackEntityProfile,
    closeEntityProfile,
  } = useEntityProfile();

  if (!activeTarget) return null;

  if (activeTarget.kind === "organization") {
    return (
      <OrganizationProfileModal
        key={`org-${activeTarget.id}`}
        orgId={activeTarget.id}
        hasBack={hasBack}
        onBack={goBackEntityProfile}
        onClose={closeEntityProfile}
      />
    );
  }

  return (
    <PartnerProfileModal
      key={`partner-${activeTarget.id}`}
      partnerUserId={activeTarget.id}
      hasBack={hasBack}
      onBack={goBackEntityProfile}
      onClose={closeEntityProfile}
    />
  );
}
