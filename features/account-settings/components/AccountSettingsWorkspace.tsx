"use client";

import type { ReactNode } from "react";
import { ProfileIdentityCard } from "./ProfileIdentityCard";
import { AppearancePreferencesCard } from "./AppearancePreferencesCard";
import { SessionControlCard } from "./SessionControlCard";
import { ChangePasswordOtpForm } from "../forms/ChangePasswordOtpForm";

function SettingsSectionRow({
  title,
  description,
  children,
  isLast = false,
}: {
  title: string;
  description: string;
  children: ReactNode;
  isLast?: boolean;
}) {
  return (
    <section
      className={
        isLast
          ? "grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 pt-8 pb-4"
          : "grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 py-8 border-b border-border/80"
      }
    >
      <div className="lg:col-span-4 space-y-1">
        <h2 className="text-sm font-bold text-foreground tracking-tight">
          {title}
        </h2>
        <p className="text-xs text-muted-foreground leading-relaxed">
          {description}
        </p>
      </div>

      <div className="lg:col-span-8">{children}</div>
    </section>
  );
}

export function AccountSettingsWorkspace() {
  return (
    <div className="max-w-5xl mx-auto">
      {/* ─── Workspace Header ─── */}
      <div className="pb-6 border-b border-border">
        <h1 className="text-xl font-bold text-foreground tracking-tight">
          Settings
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your administrator profile, interface appearance, workspace
          density, and account security.
        </p>
      </div>

      {/* ─── 1. Profile & Photo ─── */}
      <SettingsSectionRow
        title="Profile & Photo"
        description="Your staff identity, console avatar, and governance attributes across the BRDGR Admin Console."
      >
        <ProfileIdentityCard />
      </SettingsSectionRow>

      {/* ─── 2. Appearance & Workspace ─── */}
      <SettingsSectionRow
        title="Appearance"
        description="Configure Light, Dark, or OS-synced color mode and choose your preferred table row density."
      >
        <AppearancePreferencesCard />
      </SettingsSectionRow>

      {/* ─── 3. Password & Verification ─── */}
      <SettingsSectionRow
        title="Password & Security"
        description="Rotate your administrator password securely using a one-time verification code sent to your email."
      >
        <ChangePasswordOtpForm />
      </SettingsSectionRow>

      {/* ─── 4. Active Session ─── */}
      <SettingsSectionRow
        title="Active Session"
        description="End your authenticated session on this device and return to the sign-in screen."
        isLast
      >
        <SessionControlCard />
      </SettingsSectionRow>
    </div>
  );
}
