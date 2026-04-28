import { useState } from "react";
import { Outlet } from "react-router-dom";
import { AuthGate } from "@/components/auth/auth-gate";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export function CrmLayout() {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  return (
    <AuthGate>
      <div className="min-h-screen bg-background text-foreground">
        <div className="flex min-h-screen overflow-x-clip">
          <Sidebar
            isMobileOpen={isMobileSidebarOpen}
            onMobileClose={() => setIsMobileSidebarOpen(false)}
          />
          <div className="flex min-w-0 flex-1 flex-col">
            <Topbar onOpenSidebar={() => setIsMobileSidebarOpen(true)} />
            <main className="min-w-0 flex-1 px-4 py-6 lg:px-8">
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </AuthGate>
  );
}
