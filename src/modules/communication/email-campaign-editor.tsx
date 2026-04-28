"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, CalendarClock, CheckCircle2, FileText } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Campaign, CampaignForm, campaignDefaults } from "@/data/email-campaigns";
import { getCurrentUser } from "@/lib/auth";
import { cn, formatDate } from "@/lib/utils";
import { emailCampaignsService } from "@/services/email-campaigns-service";

export function EmailCampaignEditor({ campaignId, initialNotice }: { campaignId?: string; initialNotice?: string | null }) {
  const [searchParams] = useSearchParams();
  const resolvedCampaignId = campaignId ?? searchParams.get("id") ?? undefined;
  const resolvedNotice = initialNotice ?? searchParams.get("notice");
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [form, setForm] = useState<CampaignForm>(campaignDefaults);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(
    resolvedNotice === "duplicated" ? "Campaign duplicated successfully" : null
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (resolvedNotice === "duplicated") {
      setFeedback("Campaign duplicated successfully");
    }
  }, [resolvedNotice]);

  useEffect(() => {
    function loadCampaign() {
      setIsLoading(true);
      setError(null);

      if (!resolvedCampaignId) {
        setCampaign(null);
        setError("Campaign ID is missing.");
        setIsLoading(false);
        return;
      }

      const loadedCampaign = emailCampaignsService.getById(resolvedCampaignId);

      if (!loadedCampaign) {
        setCampaign(null);
        setError("Unable to load campaign.");
        setIsLoading(false);
        return;
      }

      setCampaign(loadedCampaign);
      setForm({
        name: loadedCampaign.name,
        company: loadedCampaign.company,
        audience: loadedCampaign.audience,
        subject: loadedCampaign.subject,
        previewText: loadedCampaign.previewText,
        content: loadedCampaign.content,
        scheduleMode: loadedCampaign.scheduleMode,
        scheduledAt: loadedCampaign.scheduledAt
      });
      setIsLoading(false);
    }

    loadCampaign();
  }, [resolvedCampaignId]);

  const previewBody = useMemo(() => form.content || "Your campaign content preview will appear here.", [form.content]);

  function updateForm<K extends keyof CampaignForm>(key: K, value: CampaignForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function saveCampaign() {
    const currentUser = getCurrentUser();
    setIsSaving(true);
    setFeedback(null);
    setError(null);

    if (!resolvedCampaignId) {
      setError("Campaign ID is missing.");
      setIsSaving(false);
      return;
    }

    const updatedCampaign = emailCampaignsService.update(resolvedCampaignId, form, currentUser?.name ?? "Admin");

    if (!updatedCampaign) {
      setError("Unable to save campaign.");
      setIsSaving(false);
      return;
    }

    setCampaign(updatedCampaign);
    setFeedback("Campaign updated successfully");
    setIsSaving(false);
  }

  if (isLoading) {
    return (
      <PageShell title="Edit Campaign">
        <Card>
          <p className="text-sm text-muted-foreground">Loading campaign...</p>
        </Card>
      </PageShell>
    );
  }

  if (error && !campaign) {
    return (
      <PageShell title="Edit Campaign">
        <Card>
          <p className="text-sm text-rose-400">{error}</p>
          <div className="mt-4">
            <Link to="/communication/email-campaigns">
              <Button variant="secondary">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Campaigns
              </Button>
            </Link>
          </div>
        </Card>
      </PageShell>
    );
  }

  return (
    <PageShell
      title={campaign?.name ?? "Edit Campaign"}
      actions={
        <Link to="/communication/email-campaigns">
          <Button variant="secondary">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Campaigns
          </Button>
        </Link>
      }
    >
      {feedback ? (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{feedback}</div>
      ) : null}
      {error ? (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</div>
      ) : null}

      <Card>
        <CardHeader title="Campaign Details" meta="Edit the core campaign details and keep your CRM outreach polished." />
        <div className="grid gap-4 md:grid-cols-2">
          <Input value={form.name} onChange={(event) => updateForm("name", event.target.value)} placeholder="Campaign Name" />
          <Select value={form.company} onChange={(event) => updateForm("company", event.target.value as CampaignForm["company"])}>
            {["Implema BI AB", "Spearhead Consulting AB", "FocalPay Sweden AB", "Core Change AB"].map((companyOption) => (
              <option key={companyOption} value={companyOption}>
                {companyOption}
              </option>
            ))}
          </Select>
          <Select value={form.audience} onChange={(event) => updateForm("audience", event.target.value as CampaignForm["audience"])}>
            <option value="Leads">Leads</option>
            <option value="Customers">Customers</option>
          </Select>
          <Input value={form.subject} onChange={(event) => updateForm("subject", event.target.value)} placeholder="Subject Line" />
          <Input
            className="md:col-span-2"
            value={form.previewText}
            onChange={(event) => updateForm("previewText", event.target.value)}
            placeholder="Preview Text"
          />
        </div>
      </Card>

      <Card className="p-4">
        <CardHeader title="Email Builder" meta="Update the body content that will be sent to your chosen audience." />
        <textarea
          value={form.content}
          onChange={(event) => updateForm("content", event.target.value)}
          placeholder="Write your campaign email here..."
          className="min-h-[220px] w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-slate-300 focus:ring-2 focus:ring-slate-200 dark:focus:border-slate-600 dark:focus:ring-slate-800"
        />
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="p-4">
          <CardHeader title="Scheduling" meta="Choose whether this campaign should send immediately or later." />
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(["Send Now", "Schedule"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => updateForm("scheduleMode", mode)}
                  className={cn(
                    "rounded-xl px-4 py-2 text-sm font-medium transition-all",
                    form.scheduleMode === mode
                      ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                      : "border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {mode}
                </button>
              ))}
            </div>
            {form.scheduleMode === "Schedule" ? (
              <Input type="datetime-local" value={form.scheduledAt} onChange={(event) => updateForm("scheduledAt", event.target.value)} />
            ) : null}
            <div className="flex flex-wrap gap-3">
              <Button onClick={saveCampaign} disabled={isSaving}>
                <CheckCircle2 className="mr-2 h-4 w-4" />
                {isSaving ? "Saving..." : "Save Campaign"}
              </Button>
              <Button variant="secondary" disabled>
                <CalendarClock className="mr-2 h-4 w-4" />
                {campaign?.status ?? "Draft"}
              </Button>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <CardHeader title="Preview" meta={campaign ? `Last updated ${formatDate(campaign.date)}` : "Preview your current campaign content."} />
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Subject</p>
          <p className="mt-2 text-base font-semibold text-foreground">{form.subject || "Your campaign subject will appear here"}</p>

          <p className="mt-5 text-xs uppercase tracking-wide text-muted-foreground">Preview Text</p>
          <p className="mt-2 text-sm text-muted-foreground">{form.previewText || "Your preview text will appear here"}</p>

          <p className="mt-5 text-xs uppercase tracking-wide text-muted-foreground">Email Body</p>
          <div className="mt-2 whitespace-pre-wrap rounded-2xl border border-border bg-muted/30 p-4 text-sm leading-6 text-foreground">
            {previewBody}
          </div>

          <div className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
            <FileText className="h-4 w-4" />
            Status: {campaign?.status ?? "Draft"}
          </div>
        </Card>
      </div>
    </PageShell>
  );
}
