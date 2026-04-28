import { Link } from "react-router-dom";
import { EmptyState } from "@/components/ui/empty-state";

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-xl">
        <EmptyState
          title="Page not found"
          description="The route does not exist in this CRM workspace yet. The app shell is ready for future module expansion."
        />
        <div className="mt-4 text-center">
          <Link to="/dashboard" className="text-sm font-medium text-slate-900 underline-offset-4 hover:underline dark:text-white">
            Return to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
