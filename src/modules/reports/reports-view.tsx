import { Card, CardHeader } from "@/components/ui/card";
import { MiniBars, Sparkline } from "@/components/ui/chart";

export function ReportsView() {
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Card>
        <CardHeader title="Customer growth" meta="Clean trend component for backend-fed reporting later" />
        <Sparkline values={[22, 28, 34, 38, 45, 52, 61, 70]} />
      </Card>
      <Card>
        <CardHeader title="Operational score" meta="Segmented performance by workflow area" />
        <MiniBars
          data={[
            { label: "Support", value: 77 },
            { label: "Sales", value: 69 },
            { label: "Billing", value: 82 },
            { label: "Projects", value: 73 }
          ]}
        />
      </Card>
    </div>
  );
}
