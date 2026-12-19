"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@ui/Button";
import { ModalDialog } from "@ui/ModalDialog";
import { useDeleteClient } from "@features/clients/hooks/use-clients";
import { useDeletePartner } from "@features/partners/hooks/use-partners";
import {
  getUserFullName,
  isDeletableUser,
  normalizeUserRole,
} from "../components/user-display";
import type { AdminUser } from "../types/users.types";

export interface DeleteUserModalProps {
  users: AdminUser[];
  open: boolean;
  onClose: () => void;
  onDeleted?: (deletedIds: string[]) => void;
}

export function DeleteUserModal({
  users,
  open,
  onClose,
  onDeleted,
}: DeleteUserModalProps) {
  const [isBulkRunning, setIsBulkRunning] = useState(false);
  const deletePartner = useDeletePartner();
  const deleteClient = useDeleteClient();

  const deletable = users.filter(isDeletableUser);
  const skippedStaff = users.filter((u) => !isDeletableUser(u));
  const isSingle = users.length === 1;
  const singleUser = isSingle ? users[0] : null;
  const isSubmitting =
    isBulkRunning || deletePartner.isPending || deleteClient.isPending;

  const partnerCount = deletable.filter(
    (u) => normalizeUserRole(u.role) === "partner"
  ).length;
  const clientCount = deletable.filter(
    (u) => normalizeUserRole(u.role) === "client"
  ).length;

  const handleConfirm = async () => {
    if (deletable.length === 0) {
      onClose();
      return;
    }

    if (deletable.length === 1) {
      const target = deletable[0];
      const role = normalizeUserRole(target.role);
      try {
        if (role === "partner") {
          await deletePartner.mutateAsync(target.id);
        } else {
          await deleteClient.mutateAsync(target.id);
        }
        onDeleted?.([target.id]);
        onClose();
      } catch {
        // Error toast already handled by mutation hook
      }
      return;
    }

    setIsBulkRunning(true);
    const deletedIds: string[] = [];
    let failedCount = 0;

    for (const target of deletable) {
      const role = normalizeUserRole(target.role);
      try {
        if (role === "partner") {
          await deletePartner.mutateAsync(target.id);
        } else {
          await deleteClient.mutateAsync(target.id);
        }
        deletedIds.push(target.id);
      } catch {
        failedCount += 1;
      }
    }

    setIsBulkRunning(false);

    if (deletedIds.length > 0) {
      onDeleted?.(deletedIds);
    }

    if (failedCount > 0) {
      toast.warning(
        `Removed ${deletedIds.length} account(s); ${failedCount} could not be removed.`
      );
    }

    if (deletedIds.length > 0) {
      onClose();
    }
  };

  const onlyStaffSelected = deletable.length === 0 && skippedStaff.length > 0;

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={
        onlyStaffSelected
          ? "Manage Staff Account"
          : isSingle && singleUser
            ? `Delete ${getUserFullName(singleUser)}?`
            : `Delete ${deletable.length} user account${deletable.length === 1 ? "" : "s"}?`
      }
      description={
        onlyStaffSelected
          ? "Administrative credentials cannot be deleted from Global Users."
          : "This action permanently revokes platform access and cannot be undone."
      }
      preventClose={isSubmitting}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          {onlyStaffSelected ? (
            <Link
              href={
                singleUser
                  ? `/staff?inspect=${encodeURIComponent(singleUser.id)}`
                  : "/staff"
              }
              onClick={onClose}
              className="inline-flex items-center justify-center px-3 py-1.5 rounded-xl bg-[#0364FF] hover:bg-[#0364FF]/90 text-white text-xs font-semibold transition-colors"
            >
              Open Staff Console
            </Link>
          ) : (
            <Button
              type="button"
              variant="danger"
              size="sm"
              isLoading={isSubmitting}
              onClick={handleConfirm}
            >
              {isSingle
                ? "Delete Account"
                : `Delete ${deletable.length} Account${deletable.length === 1 ? "" : "s"}`}
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-3">
        {onlyStaffSelected ? (
          <div className="flex items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3.5 text-xs text-foreground">
            <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {singleUser ? (
                <>
                  <span className="font-semibold">
                    {getUserFullName(singleUser)}
                  </span>{" "}
                  ({singleUser.email}) holds an internal administrative role (
                  <code className="font-mono">{singleUser.role}</code>) and must
                  be managed in the Staff Console.
                </>
              ) : (
                "Only partner and client accounts can be deleted here."
              )}
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-start gap-3 rounded-xl border border-rose-500/25 bg-rose-500/10 p-3.5 text-xs text-foreground">
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <div className="space-y-1 leading-relaxed">
                {isSingle && singleUser ? (
                  <p>
                    You are permanently removing{" "}
                    <span className="font-semibold">
                      {getUserFullName(singleUser)}
                    </span>{" "}
                    ({singleUser.email}).{" "}
                    {normalizeUserRole(singleUser.role) === "partner"
                      ? "This deletes their partner profile, vetting standing, and pending invitations."
                      : "This deletes the client record and revokes workspace access."}
                  </p>
                ) : (
                  <p>
                    Selected for permanent deletion:{" "}
                    <span className="font-semibold">
                      {partnerCount} partner{partnerCount === 1 ? "" : "s"}
                    </span>{" "}
                    and{" "}
                    <span className="font-semibold">
                      {clientCount} client{clientCount === 1 ? "" : "s"}
                    </span>
                    .
                  </p>
                )}
              </div>
            </div>

            {skippedStaff.length > 0 && (
              <p className="text-[11px] text-muted-foreground">
                {skippedStaff.length} selected internal staff account
                {skippedStaff.length === 1 ? "" : "s"} will be skipped
                automatically.
              </p>
            )}
          </>
        )}
      </div>
    </ModalDialog>
  );
}
