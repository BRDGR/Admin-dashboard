import type { Metadata } from "next";
import { LoginWorkspace } from "@features/auth/components/LoginWorkspace";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to the BRDGR Admin Console",
};

export default function AdminLoginPage() {
  return <LoginWorkspace />;
}
