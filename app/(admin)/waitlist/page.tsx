import type { Metadata } from "next";
import { WaitlistWorkspace } from "@features/waitlist/components/WaitlistWorkspace";

export const metadata: Metadata = { title: "Waitlist" };

export default function WaitlistPage() {
  return <WaitlistWorkspace />;
}
