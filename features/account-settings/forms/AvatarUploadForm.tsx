"use client";

import { useRef, useState } from "react";
import { Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@ui/Button";
import { useUploadAdminImage } from "../hooks/use-admin-profile";
import { RemoveAvatarModal } from "../modals/RemoveAvatarModal";
import { useAdminAuth } from "@/context/AdminAuthContext";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
]);

export interface AvatarUploadFormProps {
  avatarUrl?: string | null;
  fullName: string;
  initials: string;
}

export function AvatarUploadForm({
  avatarUrl,
  fullName,
  initials,
}: AvatarUploadFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);

  const uploadMutation = useUploadAdminImage();
  const { refreshProfile } = useAdminAuth();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      toast.error("Please select a PNG, JPG, or WEBP image file.");
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      toast.error("Image exceeds the 5 MB maximum upload size.");
      return;
    }

    try {
      await uploadMutation.mutateAsync(file);
      await refreshProfile();
    } catch {
      // Error toast is already surfaced by useUploadAdminImage
    }
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border/80">
        <div className="flex items-center gap-4">
          <div className="relative w-16 h-16 rounded-2xl border border-border bg-secondary/60 flex items-center justify-center overflow-hidden shrink-0">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt={fullName}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-lg font-bold text-[#0364FF] dark:text-[#6FA6FF] tracking-tight">
                {initials}
              </span>
            )}
          </div>

          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground">
              Profile Photo
            </p>
            <p className="text-xs text-muted-foreground">
              PNG, JPG, or WEBP · Maximum file size 5 MB
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />

          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={uploadMutation.isPending}
            leftIcon={<Upload className="w-3.5 h-3.5" />}
            onClick={() => fileInputRef.current?.click()}
          >
            {avatarUrl ? "Change Photo" : "Upload Photo"}
          </Button>

          {avatarUrl && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={uploadMutation.isPending}
              leftIcon={<Trash2 className="w-3.5 h-3.5 text-rose-500" />}
              onClick={() => setConfirmRemoveOpen(true)}
              className="text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-500/10"
            >
              Remove
            </Button>
          )}
        </div>
      </div>

      <RemoveAvatarModal
        open={confirmRemoveOpen}
        onClose={() => setConfirmRemoveOpen(false)}
      />
    </>
  );
}
