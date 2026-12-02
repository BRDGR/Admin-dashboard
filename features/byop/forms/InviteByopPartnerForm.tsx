"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@ui/Button";
import { InputField } from "@ui/InputField";
import { useOrganizations } from "@features/organizations/hooks/use-organizations";
import { useInviteByopPartner } from "../hooks/use-byop-relationships";

export interface InviteByopPartnerFormProps {
  defaultOrgId?: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export function InviteByopPartnerForm({
  defaultOrgId = "",
  onSuccess,
  onCancel,
}: InviteByopPartnerFormProps) {
  const { data: orgsData, isLoading: isLoadingOrgs } = useOrganizations(1, 100);
  const inviteMutation = useInviteByopPartner();

  const organizations = orgsData?.organizations ?? [];

  const [clientOrgId, setClientOrgId] = useState(defaultOrgId);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [partnerEmail, setPartnerEmail] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const org = clientOrgId.trim();
    const first = firstName.trim();
    const last = lastName.trim();
    const email = partnerEmail.trim().toLowerCase();

    if (!org) {
      setFormError("Select the client organization sponsoring this partner.");
      return;
    }
    if (!first || !last) {
      setFormError("Partner first name and last name are required.");
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError("Enter a valid partner email address.");
      return;
    }

    try {
      await inviteMutation.mutateAsync({
        clientOrgId: org,
        firstName: first,
        lastName: last,
        partnerEmail: email,
      });
      onSuccess();
    } catch {
      // Error toast surfaced by useInviteByopPartner
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label
          htmlFor="byop-client-org"
          className="text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          Client Organization
        </label>
        <select
          id="byop-client-org"
          value={clientOrgId}
          disabled={isLoadingOrgs}
          onChange={(e) => setClientOrgId(e.target.value)}
          className="w-full h-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-3.5 text-sm text-foreground focus:outline-none focus:border-[#0364FF] focus:ring-3 focus:ring-[#0364FF]/15"
        >
          <option value="">
            {isLoadingOrgs
              ? "Loading organizations…"
              : "Select a client organization…"}
          </option>
          {organizations.map(({ organization }) => (
            <option key={organization.id} value={organization.id}>
              {organization.name}
              {organization.companyType ? ` · ${organization.companyType}` : ""}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <InputField
          label="Partner First Name"
          placeholder="e.g. Daniel"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
        />
        <InputField
          label="Partner Last Name"
          placeholder="e.g. Mensah"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
        />
      </div>

      <InputField
        type="email"
        label="Partner Email Address"
        placeholder="partner@domain.com"
        hint="An invitation link tied directly to the selected client organization will be emailed."
        value={partnerEmail}
        onChange={(e) => setPartnerEmail(e.target.value)}
      />

      {formError && (
        <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
          {formError}
        </p>
      )}

      <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border/70">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={inviteMutation.isPending}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="sm"
          isLoading={inviteMutation.isPending}
        >
          Send BYOP Invitation
        </Button>
      </div>
    </form>
  );
}
