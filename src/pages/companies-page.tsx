"use client";

import { useState } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { CompanyGrid } from "@/modules/companies/company-grid";

export function CompaniesPage() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <PageShell
      title="Companies"
      actions={
        <Button onClick={() => setIsCreateOpen(true)} className="whitespace-nowrap px-4 sm:px-5">
          New Company
        </Button>
      }
    >
      <CompanyGrid open={isCreateOpen} onOpenChange={setIsCreateOpen} showCreateButton={false} />
    </PageShell>
  );
}
