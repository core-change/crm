import { Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function EmptyState({
  title,
  description,
  action
}: {
  title: string;
  description: string;
  action?: string;
}) {
  return (
    <Card className="flex min-h-64 flex-col items-center justify-center text-center">
      <div className="rounded-2xl bg-muted p-4">
        <Inbox className="h-7 w-7 text-muted-foreground" />
      </div>
      <h3 className="mt-5 text-lg font-semibold">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">{description}</p>
      {action ? <Button className="mt-5">{action}</Button> : null}
    </Card>
  );
}
