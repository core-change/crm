"use client";

import { useEffect, useRef } from "react";
import { clearCurrentUser, getAuthToken, getCurrentUser } from "@/lib/auth";
import { invoicesService } from "@/services/invoices-service";
import { userManagementService } from "@/services/user-management-service";
import { workspaceSettingsService } from "@/services/workspace-settings-service";
import { useAppStore } from "@/store/app-store";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const theme = useAppStore((state) => state.workspaceSettings.theme);
  const updateWorkspaceSettings = useAppStore((state) => state.updateWorkspaceSettings);
  const setInvoices = useAppStore((state) => state.setInvoices);
  const setUsers = useAppStore((state) => state.setUsers);
  const hasInitialized = useRef(false);

  useEffect(() => {
    async function initializeApp() {
      const root = document.documentElement;
      const savedTheme = window.localStorage.getItem("theme") || window.localStorage.getItem("corechange-crm-theme");
      const resolvedTheme = savedTheme || (root.classList.contains("dark") ? "dark" : "light");
      const token = getAuthToken();
      const currentUser = token ? getCurrentUser() : null;

      if (!token) {
        clearCurrentUser();
        updateWorkspaceSettings({ theme: resolvedTheme === "light" ? "light" : "dark" });
        useAppStore.setState({ currentUser: null, authReady: true });
        hasInitialized.current = true;
        return;
      }

      try {
        const [settingsResult, invoicesResult, usersResult] = await Promise.allSettled([
          workspaceSettingsService.getWorkspaceSettings(),
          invoicesService.getInvoices(),
          userManagementService.getUsers()
        ]);

        if (settingsResult.status === "fulfilled") {
          updateWorkspaceSettings({
            ...settingsResult.value,
            theme: savedTheme ? (resolvedTheme === "light" ? "light" : "dark") : settingsResult.value.theme
          });
        } else {
          updateWorkspaceSettings({ theme: resolvedTheme === "light" ? "light" : "dark" });
        }

        if (invoicesResult.status === "fulfilled") {
          setInvoices(invoicesResult.value);
        }

        if (usersResult.status === "fulfilled") {
          setUsers(usersResult.value);
        }
      } catch {
        updateWorkspaceSettings({ theme: resolvedTheme === "light" ? "light" : "dark" });
      } finally {
        useAppStore.setState({ currentUser, authReady: true });
        hasInitialized.current = true;
      }
    }

    void initializeApp();
  }, [setInvoices, setUsers, updateWorkspaceSettings]);

  useEffect(() => {
    if (!hasInitialized.current) {
      return;
    }

    const isDark = theme === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
    window.localStorage.setItem("theme", theme);
    window.localStorage.setItem("corechange-crm-theme", theme);
  }, [theme]);

  return children;
}
