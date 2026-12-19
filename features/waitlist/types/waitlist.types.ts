export interface WaitlistEntry {
  id: string;
  fullName: string;
  email: string;
  role: string;
  company: string;
  lookingFor: string;
  createdAt: string;
  status: "pending" | "approved" | "rejected";
}
