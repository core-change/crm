"use client";

import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  BarChart3,
  Building2,
  ChevronDown,
  ChevronLeft,
  ClipboardList,
  CreditCard,
  FolderKanban,
  KanbanSquare,
  LayoutDashboard,
  Mail,
  Menu,
  MessageSquare,
  Receipt,
  Send,
  Settings,
  ShieldCheck,
  Users
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

type SidebarItem = { href: string; label: string; icon: typeof LayoutDashboard; badge?: string };
type SidebarGroupData = { title: string; items: SidebarItem[]; collapsible?: boolean };
const groups: SidebarGroupData[] = [
  {
    title: "Core",
    items: [{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }]
  },
  {
    title: "Business",
    collapsible: true,
    items: [
      { href: "/companies", label: "Companies", icon: Building2 },
      { href: "/customers", label: "Customers", icon: Users },
      { href: "/leads", label: "Leads", icon: KanbanSquare }
    ]
  },
  {
    title: "Operations",
    collapsible: true,
    items: [
      { href: "/projects", label: "Projects", icon: FolderKanban },
      { href: "/tasks", label: "Tasks", icon: ClipboardList },
      { href: "/activity", label: "Activities", icon: CreditCard }
    ]
  },
  {
    title: "Support",
    collapsible: true,
    items: [{ href: "/tickets", label: "Tickets", icon: ShieldCheck }]
  },
  {
    title: "Finance",
    collapsible: true,
    items: [{ href: "/invoices", label: "Invoices", icon: Receipt }]
  },
  {
    title: "Analytics",
    collapsible: true,
    items: [{ href: "/reports", label: "Reports", icon: BarChart3 }]
  },
  {
    title: "Communication",
    collapsible: true,
    items: [
      { href: "/communication/email", label: "Email", icon: Mail, badge: "1" },
      { href: "/communication/email-campaigns", label: "Email Campaigns", icon: Send },
      { href: "/communication/sms-campaigns", label: "SMS Campaigns", icon: MessageSquare }
    ]
  },
  {
    title: "System",
    collapsible: true,
    items: [
      { href: "/users", label: "Users", icon: Users },
      { href: "/settings", label: "Settings", icon: Settings }
    ]
  }
];

type SidebarLinkProps = {
  item: SidebarItem;
  pathname: string | null;
  isCollapsed?: boolean;
  onNavigate?: () => void;
};

type SidebarGroupProps = {
  title: string;
  items: SidebarItem[];
  isOpen: boolean;
  isCollapsed?: boolean;
  onToggle: () => void;
  pathname: string | null;
  onNavigate?: () => void;
};

function SidebarLink({ item, pathname, isCollapsed = false, onNavigate }: SidebarLinkProps) {
  const Icon = item.icon;
  const active = pathname === item.href || pathname?.startsWith(`${item.href}/`) === true;

  return (
    <div className="group relative">
      <Link
        to={item.href}
        aria-label={item.label}
        title={isCollapsed ? item.label : undefined}
        onClick={onNavigate}
        className={cn(
          "flex items-center rounded-xl text-sm font-medium transition-all",
          isCollapsed ? "mx-auto h-12 w-12 justify-center rounded-2xl px-0 py-0" : "gap-3 px-3 py-2.5",
          active
            ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        )}
      >
        <div className="relative flex h-5 w-5 items-center justify-center">
          <Icon className="h-4 w-4 shrink-0" />
        </div>

        {!isCollapsed ? <span className="flex-1 truncate">{item.label}</span> : null}

        {item.badge && !isCollapsed ? (
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-semibold text-white">
            {item.badge}
          </span>
        ) : null}
      </Link>

      {isCollapsed ? (
        <div className="pointer-events-none absolute left-full top-1/2 z-20 ml-3 -translate-y-1/2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100">
          {item.label}
        </div>
      ) : null}
    </div>
  );
}

function SidebarGroup({
  title,
  items,
  isOpen,
  isCollapsed = false,
  onToggle,
  pathname,
  onNavigate
}: SidebarGroupProps) {
  if (isCollapsed) {
    const GroupIcon = items[0]?.icon ?? LayoutDashboard;
    const hasActiveItem = items.some((item) => pathname === item.href || pathname?.startsWith(`${item.href}/`) === true);

    return (
      <div className="group relative flex justify-center">
        <button
          type="button"
          aria-label={title}
          title={title}
          className={cn(
            "flex h-12 w-12 justify-center rounded-2xl px-0 py-0 text-sm font-medium transition-all",
            hasActiveItem
              ? "bg-muted text-foreground shadow-sm"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <GroupIcon className="h-4 w-4 shrink-0" />
        </button>

        <div className="absolute left-full top-1/2 z-20 h-[calc(100%+2rem)] w-6 -translate-y-1/2" />
        <div className="pointer-events-none absolute left-full top-1/2 z-30 ml-2 w-64 -translate-y-1/2 rounded-[24px] border border-border bg-card p-4 opacity-0 shadow-xl transition-all duration-200 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100">
          <div className="mb-3 px-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              {title}
            </p>
          </div>
          <div className="space-y-1">
            {items.map((item) => (
              <SidebarLink key={item.href} item={item} pathname={pathname} onNavigate={onNavigate} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-all hover:bg-muted/70"
        aria-expanded={isOpen}
        aria-controls={`${title.toLowerCase()}-sidebar-group`}
      >
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          {title}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-muted-foreground transition-transform",
            isOpen ? "rotate-0" : "-rotate-90"
          )}
        />
      </button>

      <div
        id={`${title.toLowerCase()}-sidebar-group`}
        className={cn(
          "grid transition-all duration-200 ease-out",
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden">
          <div className="space-y-1 pl-3">
            {items.map((item) => (
              <SidebarLink
                key={item.href}
                item={item}
                pathname={pathname}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Sidebar({
  isMobileOpen = false,
  onMobileClose
}: {
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
}) {
  const location = useLocation();
  const pathname = location.pathname;
  const workspaceSettings = useAppStore((state) => state.workspaceSettings);
  const coreGroup = groups.find((group) => group.title === "Core");
  const collapsibleGroups = groups.filter((group) => group.collapsible);
  const workspaceMonogram =
    workspaceSettings.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "CC";

  const getActiveGroupTitle = () =>
    collapsibleGroups.find((group) =>
      group.items.some((item) => pathname === item.href || pathname?.startsWith(`${item.href}/`) === true)
    )?.title ?? null;

  const [expandedGroup, setExpandedGroup] = useState<string | null>(getActiveGroupTitle);
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    const activeGroup = getActiveGroupTitle();

    if (!activeGroup || isCollapsed) {
      return;
    }

    setExpandedGroup((current) => (current === activeGroup ? current : activeGroup));
  }, [isCollapsed, pathname]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const storedGroup = window.localStorage.getItem("corechange-sidebar-expanded-group");
    const storedCollapsed = window.localStorage.getItem("corechange-sidebar-collapsed");
    const activeGroup = getActiveGroupTitle();

    if (storedCollapsed) {
      setIsCollapsed(storedCollapsed === "true");
    }

    const nextGroup = activeGroup ?? storedGroup;

    if (nextGroup && collapsibleGroups.some((group) => group.title === nextGroup)) {
      setExpandedGroup(nextGroup);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem("corechange-sidebar-collapsed", String(isCollapsed));
  }, [isCollapsed]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    if (expandedGroup) {
      window.localStorage.setItem("corechange-sidebar-expanded-group", expandedGroup);
    } else {
      window.localStorage.removeItem("corechange-sidebar-expanded-group");
    }
  }, [expandedGroup]);

  useEffect(() => {
    if (!isMobileOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isMobileOpen]);

  const toggleGroup = (title: string) => {
    setExpandedGroup((current) => (current === title ? null : title));
  };

  const sidebarContent = (
    <>
      {isCollapsed ? (
        <div className="mb-10 flex justify-center">
          <button
            type="button"
            onClick={() => setIsCollapsed(false)}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="hidden h-12 w-12 items-center justify-center rounded-2xl text-muted-foreground transition-all hover:bg-muted hover:text-foreground lg:flex"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      ) : (
        <div className="mb-6 space-y-3">
          <div className="flex items-start justify-between gap-3 px-2">
            <div className="flex min-w-0 flex-1 items-start gap-3 overflow-hidden">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-900 text-base font-bold text-white dark:bg-white dark:text-slate-900">
                {workspaceSettings.logoDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={workspaceSettings.logoDataUrl} alt={workspaceSettings.name} className="h-full w-full object-cover" />
                ) : (
                  workspaceMonogram
                )}
              </div>
              <div className="min-w-0 flex-1 overflow-hidden pt-1 transition-all duration-200">
                <p className="whitespace-nowrap text-base font-bold tracking-tight text-foreground">{workspaceSettings.name}</p>
                <p className="truncate text-sm font-medium leading-5 text-muted-foreground">{workspaceSettings.subtitle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsCollapsed(true)}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="hidden h-8 w-8 shrink-0 self-start items-center justify-center rounded-xl border border-border bg-background/70 text-muted-foreground transition-all hover:bg-muted hover:text-foreground lg:flex"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <nav className={cn("space-y-4", isCollapsed && "flex flex-col items-center gap-7 space-y-0")}>
        {coreGroup ? (
          <div className={cn("space-y-1", isCollapsed && "w-full")}>
            {!isCollapsed ? (
              <div className="px-3 py-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  {coreGroup.title}
                </span>
              </div>
            ) : null}
            <div className={cn("space-y-1", isCollapsed && "space-y-5")}>
              {coreGroup.items.map((item) => (
                <SidebarLink
                  key={item.href}
                  item={item}
                  pathname={pathname}
                  isCollapsed={isCollapsed}
                  onNavigate={onMobileClose}
                />
              ))}
            </div>
          </div>
        ) : null}

        {collapsibleGroups.map((group) => (
          <SidebarGroup
            key={group.title}
            title={group.title}
            items={group.items}
            isOpen={expandedGroup === group.title}
            isCollapsed={isCollapsed}
            onToggle={() => toggleGroup(group.title)}
            pathname={pathname}
            onNavigate={onMobileClose}
          />
        ))}
      </nav>
    </>
  );

  return (
    <>
      <aside
        className={cn(
          "hidden shrink-0 border-r border-border bg-card/90 px-4 py-6 transition-[width] duration-300 lg:block",
          isCollapsed ? "w-24 px-2.5" : "w-72"
        )}
      >
        {sidebarContent}
      </aside>

      <div
        className={cn(
          "fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-sm transition-opacity duration-300 lg:hidden",
          isMobileOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={onMobileClose}
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[min(20rem,85vw)] border-r border-border bg-card/95 px-4 py-6 shadow-2xl transition-transform duration-300 lg:hidden",
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
        aria-hidden={!isMobileOpen}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
