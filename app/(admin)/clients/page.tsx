import type { Metadata } from "next";
import { ClientsWorkspace } from "@features/clients/components/ClientsWorkspace";

export const metadata: Metadata = { title: "Clients" };

export default function ClientsPage() {
  return <ClientsWorkspace />;
}
