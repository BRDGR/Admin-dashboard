export interface DemoRequest {
  id: string;
  email: string;
  phone: string;
  companyName: string;
  companyType: string;
  message: string;
  createdAt: string;
  status: "pending_schedule" | "scheduled" | "completed" | "cancelled";
  userAgent?: string;
  referrer?: string;
}
