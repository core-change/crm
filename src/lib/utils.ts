import { defaultWorkspaceSettings, getLocaleForLanguage, WorkspaceSettings } from "@/lib/workspace-settings";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function resolveWorkspaceSettings(settings?: WorkspaceSettings) {
  return settings ?? defaultWorkspaceSettings;
}

function getDateParts(value: string | Date, settings: WorkspaceSettings) {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: settings.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });
  const parts = formatter.formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  if (!year || !month || !day) {
    return null;
  }

  return { year, month, day, date };
}

export function formatCurrency(value: number, settings?: WorkspaceSettings) {
  const resolvedSettings = resolveWorkspaceSettings(settings);

  return new Intl.NumberFormat(getLocaleForLanguage(resolvedSettings.language), {
    style: "currency",
    currency: resolvedSettings.currency,
    maximumFractionDigits: 0
  }).format(value);
}

export function formatDate(value: string, settings?: WorkspaceSettings) {
  const resolvedSettings = resolveWorkspaceSettings(settings);
  const parts = getDateParts(value, resolvedSettings);

  if (!parts) {
    return value;
  }

  if (resolvedSettings.dateFormat === "YYYY-MM-DD") {
    return `${parts.year}-${parts.month}-${parts.day}`;
  }

  if (resolvedSettings.dateFormat === "MM/DD/YYYY") {
    return `${parts.month}/${parts.day}/${parts.year}`;
  }

  return `${parts.day}/${parts.month}/${parts.year}`;
}

export function formatTime(value: string, settings?: WorkspaceSettings) {
  const resolvedSettings = resolveWorkspaceSettings(settings);
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(getLocaleForLanguage(resolvedSettings.language), {
    timeZone: resolvedSettings.timezone,
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
}

export function formatRelativeTime(value: string | Date, now: Date = new Date()) {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return typeof value === "string" ? value : "";
  }

  const diffMs = date.getTime() - now.getTime();
  const diffMinutes = Math.round(diffMs / 60000);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

  if (Math.abs(diffMinutes) < 60) {
    return rtf.format(diffMinutes, "minute");
  }

  const diffHours = Math.round(diffMinutes / 60);
  if (Math.abs(diffHours) < 24) {
    return rtf.format(diffHours, "hour");
  }

  const diffDays = Math.round(diffHours / 24);
  if (Math.abs(diffDays) < 7) {
    return rtf.format(diffDays, "day");
  }

  const diffWeeks = Math.round(diffDays / 7);
  if (Math.abs(diffWeeks) < 5) {
    return rtf.format(diffWeeks, "week");
  }

  const diffMonths = Math.round(diffDays / 30);
  if (Math.abs(diffMonths) < 12) {
    return rtf.format(diffMonths, "month");
  }

  const diffYears = Math.round(diffDays / 365);
  return rtf.format(diffYears, "year");
}
