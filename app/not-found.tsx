import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
      <div className="bg-card rounded-2xl p-6 max-w-md w-full border border-border text-center space-y-4">
        <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
          <FileQuestion className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h2 className="text-base font-bold">Page Not Found</h2>
          <p className="text-xs text-muted-foreground leading-relaxed">
            The admin route you requested does not exist.
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return Home</span>
        </Link>
      </div>
    </div>
  );
}
