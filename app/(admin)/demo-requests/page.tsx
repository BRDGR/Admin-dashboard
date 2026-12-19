import type { Metadata } from "next";
import { DemoRequestsWorkspace } from "@features/demo-requests/components/DemoRequestsWorkspace";

export const metadata: Metadata = { title: "Demo Requests" };

export default function DemoRequestsPage() {
  return <DemoRequestsWorkspace />;
}
