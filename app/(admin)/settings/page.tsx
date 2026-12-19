import type { Metadata } from "next";
import { AccountSettingsWorkspace } from "@features/account-settings/components/AccountSettingsWorkspace";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return <AccountSettingsWorkspace />;
}
