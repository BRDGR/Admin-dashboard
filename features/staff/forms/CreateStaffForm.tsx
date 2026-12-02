"use client";

import { useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { Button } from "@ui/Button";
import { InputField } from "@ui/InputField";
import { useCreateStaff } from "../hooks/use-staff";
import type { StaffRole } from "../types/staff.types";
import { cn } from "@/lib/utils";

const ROLE_OPTIONS: {
  value: StaffRole;
  title: string;
  description: string;
}[] = [
  {
    value: "admin",
    title: "Admin",
    description: "Standard directory, compliance queue, and read/review access.",
  },
  {
    value: "ops_admin",
    title: "Operations Admin",
    description:
      "Full campaign review, matchmaking, partner vetting, and task verification.",
  },
  {
    value: "super_admin",
    title: "Super Admin",
    description:
      "Unrestricted governance: staff provisioning, maker-checker approvals, and system controls.",
  },
];

export interface CreateStaffFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export function CreateStaffForm({ onSuccess, onCancel }: CreateStaffFormProps) {
  const createMutation = useCreateStaff();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<StaffRole>("ops_admin");
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedFirst || !trimmedLast) {
      setFormError("Both first name and last name are required.");
      return;
    }

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError("Enter a valid corporate email address.");
      return;
    }

    try {
      await createMutation.mutateAsync({
        firstName: trimmedFirst,
        lastName: trimmedLast,
        email: trimmedEmail,
        role,
      });
      onSuccess();
    } catch {
      // Error toast is surfaced by useCreateStaff
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <InputField
          label="First Name"
          placeholder="e.g. Amara"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
        />
        <InputField
          label="Last Name"
          placeholder="e.g. Okafor"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
        />
      </div>

      <InputField
        type="email"
        label="Corporate Email"
        placeholder="name@brdgr.io"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          Governance Role
        </label>
        <div role="radiogroup" aria-label="Governance role" className="space-y-2">
          {ROLE_OPTIONS.map((opt) => {
            const active = role === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setRole(opt.value)}
                className={cn(
                  "w-full flex items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer",
                  active
                    ? "border-[#0364FF] bg-[#0364FF]/[0.04] dark:bg-[#0364FF]/[0.10] ring-2 ring-[#0364FF]/15"
                    : "border-border hover:border-slate-300 dark:hover:border-slate-700 bg-card hover:bg-secondary/30"
                )}
              >
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-foreground">
                    {opt.title}
                  </p>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {opt.description}
                  </p>
                </div>

                <span
                  className={cn(
                    "w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5",
                    active
                      ? "border-[#0364FF] bg-[#0364FF] text-white"
                      : "border-slate-300 dark:border-slate-700"
                  )}
                >
                  {active && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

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
          disabled={createMutation.isPending}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="sm"
          isLoading={createMutation.isPending}
        >
          Provision Staff Account
        </Button>
      </div>
    </form>
  );
}
