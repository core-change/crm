"use client";

import { Bell, LogOut, Menu, MoonStar, Search, SunMedium } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { clearCurrentUser } from "@/lib/auth";
import { useAppStore } from "@/store/app-store";

export function Topbar({ onOpenSidebar }: { onOpenSidebar?: () => void }) {
  const navigate = useNavigate();
  const companies = useAppStore((state) => state.companies);
  const selectedCompany = useAppStore((state) => state.selectedCompany);
  const globalSearch = useAppStore((state) => state.globalSearch);
  const theme = useAppStore((state) => state.workspaceSettings.theme);
  const currentUser = useAppStore((state) => state.currentUser);
  const setSelectedCompany = useAppStore((state) => state.setSelectedCompany);
  const setGlobalSearch = useAppStore((state) => state.setGlobalSearch);
  const setCurrentUser = useAppStore((state) => state.setCurrentUser);
  const toggleDarkMode = useAppStore((state) => state.toggleDarkMode);
  const darkMode = theme === "dark";

  function handleLogout() {
    clearCurrentUser();
    setCurrentUser(null);
    navigate("/", { replace: true });
  }

  return (
    <div className="z-30 border-b border-border bg-background/90 px-4 py-3 backdrop-blur lg:sticky lg:top-0 lg:px-8 lg:py-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center justify-between gap-3 lg:hidden">
          <Button
            variant="ghost"
            onClick={onOpenSidebar}
            aria-label="Open navigation"
            className="h-11 w-11 shrink-0 px-0"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex min-w-0 items-center gap-2">
            <Button variant="ghost" onClick={toggleDarkMode} aria-label="Toggle dark mode" className="h-11 w-11 shrink-0 px-0">
              {darkMode ? <SunMedium className="h-4 w-4" /> : <MoonStar className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" aria-label="Notifications" className="relative h-11 w-11 shrink-0 px-0">
              <Bell className="h-4 w-4" />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent" />
            </Button>
            <div className="flex min-w-0 items-center gap-2 rounded-xl border border-border bg-card px-2.5 py-2 shadow-sm">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white dark:bg-white dark:text-slate-900">
                {currentUser?.name.slice(0, 1).toUpperCase() ?? "A"}
              </div>
              <Button
                variant="ghost"
                onClick={handleLogout}
                aria-label="Logout"
                className="h-10 shrink-0 px-2"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-3 md:flex-row md:items-center">
          <div className="w-full md:max-w-[220px]">
            <Select value={selectedCompany} onChange={(event) => setSelectedCompany(event.target.value as typeof selectedCompany)}>
              <option value="ALL">All Companies</option>
              {companies.map((company) => (
                <option key={company.id} value={company.name}>
                  {company.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="relative min-w-0 w-full md:max-w-xl xl:flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={globalSearch}
              onChange={(event) => setGlobalSearch(event.target.value)}
              placeholder="Search customers, tickets, projects, invoices..."
              className="h-11 pl-10"
            />
          </div>
        </div>
        <div className="hidden items-center justify-between gap-3 lg:flex xl:justify-end">
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={toggleDarkMode} aria-label="Toggle dark mode" className="h-11 w-11 px-0">
              {darkMode ? <SunMedium className="h-4 w-4" /> : <MoonStar className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" aria-label="Notifications" className="relative h-11 w-11 px-0">
              <Bell className="h-4 w-4" />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent" />
            </Button>
          </div>
          <div className="ml-auto flex min-w-0 items-center gap-2 rounded-xl border border-border bg-card px-2.5 py-2 shadow-sm sm:px-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white dark:bg-white dark:text-slate-900">
              {currentUser?.name.slice(0, 1).toUpperCase() ?? "A"}
            </div>
            <div className="hidden min-w-0 text-left md:block">
              <p className="truncate text-sm font-medium text-foreground">{currentUser?.name ?? "Admin"}</p>
              <p className="truncate text-xs text-muted-foreground">{currentUser?.email ?? `admin@${import.meta.env.VITE_COMPANY_DOMAIN ?? "corechange.se"}`}</p>
            </div>
            <Button
              variant="ghost"
              onClick={handleLogout}
              aria-label="Logout"
              className="h-10 shrink-0 px-2 sm:px-3 md:px-4"
            >
              <LogOut className="h-4 w-4 md:mr-2" />
              <span className="hidden md:inline">Logout</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
