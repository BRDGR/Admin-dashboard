import type { Metadata } from "next";
import { DirectoryWorkspace } from "@features/directory-contacts/components/DirectoryWorkspace";

export const metadata: Metadata = { title: "Directory" };

export default function DirectoryPage() {
  return <DirectoryWorkspace />;
}
