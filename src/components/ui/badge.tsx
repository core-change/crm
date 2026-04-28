import { cn } from "@/lib/utils";

const badgeStyles: Record<string, string> = {
  Active: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  Onboarding: "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  "At Risk": "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  Inactive: "bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300",
  Open: "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  "In Progress": "bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  Waiting: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  Resolved: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  Low: "bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300",
  Medium: "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  High: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  Critical: "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  Paid: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  Pending: "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  Overdue: "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  Draft: "bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300",
  Healthy: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  Watch: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  Risk: "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  Planning: "bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300",
  Completed: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  Todo: "bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300",
  Done: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  "Not Started": "bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300",
  Meeting: "bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  Call: "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  Task: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  Identify: "bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300",
  Qualify: "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  Develop: "bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  Negotiate: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  Won: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  Lost: "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  Website: "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  Referral: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  "Cold Call": "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  Other: "bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300",
  Admin: "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  Support: "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  Developer: "bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  Sales: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  Online: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  Busy: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  Offline: "bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300"
};

export function Badge({ children, className }: { children: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        badgeStyles[children] ?? "bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300",
        className
      )}
    >
      {children}
    </span>
  );
}
