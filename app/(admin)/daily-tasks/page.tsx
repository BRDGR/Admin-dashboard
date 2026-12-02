import { redirect } from "next/navigation";

export default function DailyTasksIndexPage() {
  redirect("/daily-tasks/queue");
}
