export type WorkspaceLanguage = "en" | "sv";
export type WorkspaceCurrency = "SEK" | "EUR" | "USD";
export type WorkspaceDateFormat = "DD/MM/YYYY" | "YYYY-MM-DD" | "MM/DD/YYYY";
export type WorkspaceTheme = "dark" | "light";

export type WorkspaceSettings = {
  name: string;
  subtitle: string;
  timezone: string;
  language: WorkspaceLanguage;
  currency: WorkspaceCurrency;
  dateFormat: WorkspaceDateFormat;
  theme: WorkspaceTheme;
  logoDataUrl: string | null;
};

export const WORKSPACE_SETTINGS_STORAGE_KEY = "corechange-crm-workspace-settings";

export const defaultWorkspaceSettings: WorkspaceSettings = {
  name: "CoreChange CRM",
  subtitle: "Premium company workspace",
  timezone: "Europe/Stockholm",
  language: "en",
  currency: "SEK",
  dateFormat: "DD/MM/YYYY",
  theme: "dark",
  logoDataUrl: null
};

export function getLocaleForLanguage(language: WorkspaceLanguage) {
  return language === "sv" ? "sv-SE" : "en-US";
}
