import { cn } from "@/lib/utils";

export function PageShell({
  title,
  description,
  actions,
  hideHeader = false,
  children,
  className
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  hideHeader?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("animate-fade-in space-y-5 md:space-y-6", className)}>
      {!hideHeader ? (
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">{title}</h1>
            {actions ? <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">{actions}</div> : null}
          </div>
          {description ? <p className="hidden max-w-2xl text-sm text-muted-foreground md:block">{description}</p> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}
