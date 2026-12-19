import type { Metadata } from "next";
import { UsersWorkspace } from "@features/users/components/UsersWorkspace";

export const metadata: Metadata = { title: "Users" };

export default function UsersPage() {
  return <UsersWorkspace />;
}
