"use client";

import { ChangeEvent, ReactNode, useEffect, useRef, useState } from "react";
import { CheckCircle2, ImagePlus, LoaderCircle, Palette, Settings2 } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { WorkspaceSettings } from "@/lib/workspace-settings";
import { workspaceSettingsService } from "@/services/workspace-settings-service";

function SettingField({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
      </div>
      {children}
    </div>
  );
}

function getWorkspaceMonogram(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "CC"
  );
}

export function SettingsView() {
  const workspaceSettings = useAppStore((state) => state.workspaceSettings);
  const updateWorkspaceSettingsInStore = useAppStore((state) => state.updateWorkspaceSettings);
  const [form, setForm] = useState<WorkspaceSettings>(workspaceSettings);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setForm(workspaceSettings);
  }, [workspaceSettings]);

  useEffect(() => {
    async function loadSettings() {
      setIsLoading(true);
      setError(null);

      try {
        const settings = await workspaceSettingsService.getWorkspaceSettings();
        updateWorkspaceSettingsInStore(settings);
        setForm(settings);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Unable to load workspace settings.");
      } finally {
        setIsLoading(false);
      }
    }

    void loadSettings();
  }, [updateWorkspaceSettingsInStore]);

  function updateForm<K extends keyof WorkspaceSettings>(key: K, value: WorkspaceSettings[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setMessage(null);
    setError(null);
  }

  function handleLogoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateForm("logoDataUrl", reader.result);
      }
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  async function saveSettings() {
    setIsSaving(true);
    setMessage(null);
    setError(null);

    try {
      const savedSettings = await workspaceSettingsService.updateWorkspaceSettings(form);
      updateWorkspaceSettingsInStore(savedSettings);
      setForm(savedSettings);
      setMessage("Workspace settings saved.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save workspace settings.");
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <Card className="flex min-h-[320px] items-center justify-center p-8">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <LoaderCircle className="h-4 w-4 animate-spin" />
          Loading workspace settings...
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {error ? (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</div>
      ) : null}

      {message ? (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {message}
        </div>
      ) : null}

      <Card className="overflow-hidden p-0">
        <div className="border-b border-border px-5 py-4 lg:px-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-xl font-semibold text-foreground">Workspace settings</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Keep branding, localization, and theme preferences synced from the database.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Settings2 className="h-4 w-4" />
              Live workspace configuration
            </div>
          </div>
        </div>

        <div className="space-y-5 px-5 py-5 lg:px-6 lg:py-5">
          <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
            <section className="rounded-2xl border border-border bg-card/70 p-4">
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-foreground">Branding</p>
                  <p className="mt-1 text-xs text-muted-foreground">Compact identity settings shown across the sidebar and header.</p>
                </div>
                <div className="rounded-full border border-border bg-background/70 p-2 text-muted-foreground">
                  <Palette className="h-4 w-4" />
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-[auto_1fr] lg:items-start">
                <div className="flex flex-col items-start gap-3">
                  <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-slate-900 text-base font-bold text-white dark:bg-white dark:text-slate-900">
                    {form.logoDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={form.logoDataUrl} alt="Workspace logo" className="h-full w-full object-cover" />
                    ) : (
                      getWorkspaceMonogram(form.name)
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <input ref={logoInputRef} type="file" accept="image/*" onChange={handleLogoChange} className="sr-only" />
                    <Button type="button" variant="secondary" onClick={() => logoInputRef.current?.click()}>
                      <ImagePlus className="mr-2 h-4 w-4" />
                      Upload Logo
                    </Button>
                    {form.logoDataUrl ? (
                      <Button type="button" variant="ghost" onClick={() => updateForm("logoDataUrl", null)}>
                        Remove
                      </Button>
                    ) : null}
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <SettingField label="Workspace Name">
                    <Input value={form.name} onChange={(event) => updateForm("name", event.target.value)} />
                  </SettingField>
                  <SettingField label="Workspace Subtitle">
                    <Input
                      value={form.subtitle}
                      onChange={(event) => updateForm("subtitle", event.target.value)}
                      placeholder="Premium company workspace"
                    />
                  </SettingField>
                  <div className="md:col-span-2 rounded-2xl border border-border bg-background/70 px-4 py-3">
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Preview</p>
                    <p className="mt-2 text-sm font-semibold text-foreground">{form.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{form.subtitle || "No subtitle configured"}</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-border bg-card/70 p-4">
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-foreground">Appearance</p>
                  <p className="mt-1 text-xs text-muted-foreground">Theme is saved and applied across the CRM shell.</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl border border-border bg-background/70 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-medium text-foreground">{form.theme === "dark" ? "Dark mode active" : "Light mode active"}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Switch between clean light and low-glare dark surfaces.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={form.theme === "dark"}
                      aria-label={form.theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                      onClick={() => updateForm("theme", form.theme === "dark" ? "light" : "dark")}
                      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-all focus:outline-none focus:ring-2 focus:ring-slate-200 dark:focus:ring-slate-800 ${
                        form.theme === "dark"
                          ? "border-slate-500 bg-slate-100 dark:border-slate-400 dark:bg-white/90"
                          : "border-border bg-card"
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 rounded-full bg-slate-900 transition-transform dark:bg-slate-950 ${
                          form.theme === "dark" ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-background/70 px-4 py-3 text-sm text-muted-foreground">
                  Changes are saved to the database and synced back into the sidebar, top bar, and date formatting helpers.
                </div>
              </div>
            </section>
          </div>

          <section className="rounded-2xl border border-border bg-card/70 p-4">
            <div className="mb-4">
              <p className="text-sm font-semibold text-foreground">Regional preferences</p>
              <p className="mt-1 text-xs text-muted-foreground">These values drive formatting throughout the workspace.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <SettingField label="Timezone">
                <Select value={form.timezone} onChange={(event) => updateForm("timezone", event.target.value)}>
                  <option value="Europe/Stockholm">Europe/Stockholm</option>
                  <option value="Asia/Karachi">Asia/Karachi</option>
                  <option value="UTC">UTC</option>
                </Select>
              </SettingField>
              <SettingField label="Default Language">
                <Select value={form.language} onChange={(event) => updateForm("language", event.target.value as WorkspaceSettings["language"])}>
                  <option value="en">English (EN)</option>
                  <option value="sv">Swedish (SV)</option>
                </Select>
              </SettingField>
              <SettingField label="Currency">
                <Select value={form.currency} onChange={(event) => updateForm("currency", event.target.value as WorkspaceSettings["currency"])}>
                  <option value="SEK">SEK</option>
                  <option value="EUR">EUR</option>
                  <option value="USD">USD</option>
                </Select>
              </SettingField>
              <SettingField label="Date Format">
                <Select
                  value={form.dateFormat}
                  onChange={(event) => updateForm("dateFormat", event.target.value as WorkspaceSettings["dateFormat"])}
                >
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD (ISO)</option>
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                </Select>
              </SettingField>
            </div>
          </section>

          <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
            <p className="text-xs text-muted-foreground">Workspace configuration is now backed by the API and persisted in SQL Server.</p>
            <Button type="button" onClick={() => void saveSettings()} disabled={isSaving}>
              {isSaving ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
