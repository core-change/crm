"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  CalendarClock,
  CheckCircle2,
  Clock3,
  Copy,
  FileText,
  Filter,
  ImagePlus,
  Link2,
  Mail,
  MailPlus,
  Pencil,
  Plus,
  Settings2,
  Trash2,
  Workflow
} from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { DataTable, DataTableFooter, TableCell, TableRow, type DataTableColumn, type PageSizeOption } from "@/components/ui/table";
import { Tabs } from "@/components/ui/tabs";
import { getCurrentUser } from "@/lib/auth";
import { Audience, Campaign, CampaignForm, CampaignStatus, Company, campaignDefaults } from "@/data/email-campaigns";
import { emailTemplates, renderEmailTemplate } from "@/data/email-templates";
import { cn, formatDate } from "@/lib/utils";
import { emailCampaignsService } from "@/services/email-campaigns-service";

type JourneyStatus = "Active" | "Draft";
type StepType = "Send Email" | "Wait" | "Create Task";
type WaitUnit = "Hours" | "Days";
type TaskPriority = "Low" | "Medium" | "High";
type SimulationState = "idle" | "running" | "completed";
type EmailCampaignsTab = "Campaigns" | "Customer Journeys";
type CampaignSortKey = "name" | "company" | "audience" | "recipients" | "openRate" | "clickRate" | "status" | "date";

type Journey = {
  id: string;
  name: string;
  company: Company;
  audience: Audience;
  trigger: string;
  participants: number;
  status: JourneyStatus;
  steps: JourneyStep[];
  executionLog: JourneyExecutionEvent[];
  simulationState: SimulationState;
  lastRunAt?: string;
};

type JourneyExecutionEvent = {
  id: string;
  message: string;
  timestamp: string;
};

type JourneyForm = {
  id?: string;
  name: string;
  company: Company;
  audience: Audience;
  trigger: string;
};

type JourneyStep = {
  id: string;
  type: StepType;
  description: string;
  templateId: string;
  overrideSubject: boolean;
  overrideMessage: boolean;
  subjectOverride: string;
  messageOverride: string;
  durationValue: string;
  durationUnit: WaitUnit;
  taskTitle: string;
  assignUser: string;
  dueAfterDays: string;
  priority: TaskPriority;
};

const companies: Company[] = ["Implema BI AB", "Spearhead Consulting AB", "FocalPay Sweden AB", "Core Change AB"];
const users = ["Sana Khan", "Ali Raza"];
const journeyTriggers = [
  "Lead created",
  "Lead status changed",
  "Customer created",
  "Customer inactive (30 days)",
  "Customer inactive (60 days)",
  "Customer inactive (90 days)",
  "Ticket closed",
  "Invoice paid",
  "Project completed"
] as const;

const campaignStats = [
  { label: "Total Emails Sent", value: "12,450", meta: "Across active outreach" },
  { label: "Open Rate", value: "42%", meta: "Average campaign engagement" },
  { label: "Click Rate", value: "18%", meta: "Link clicks from delivered emails" },
  { label: "Active Campaigns", value: "6", meta: "Running or scheduled now" }
];

const journeyDefaults: JourneyForm = {
  name: "Lead Welcome Flow",
  company: "Spearhead Consulting AB",
  audience: "Leads",
  trigger: "Lead created"
};

function createStep(type: StepType, index: number): JourneyStep {
  return {
    id: `${type.toLowerCase().replace(/\s+/g, "-")}-${index}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    description:
      type === "Send Email"
        ? "Deliver a reusable email template with optional step-level overrides."
        : type === "Wait"
          ? "Pause the journey before the next automation step."
          : "Create a follow-up task for the responsible teammate.",
    templateId: emailTemplates[0].id,
    overrideSubject: false,
    overrideMessage: false,
    subjectOverride: "",
    messageOverride: "",
    durationValue: type === "Wait" ? "2" : "1",
    durationUnit: "Days",
    taskTitle: type === "Create Task" ? "Follow up with new lead" : "",
    assignUser: "Sana Khan",
    dueAfterDays: type === "Create Task" ? "2" : "1",
    priority: "Medium"
  };
}

function stepIcon(type: StepType) {
  switch (type) {
    case "Send Email":
      return Mail;
    case "Wait":
      return Clock3;
    case "Create Task":
      return CheckCircle2;
  }
}

function randomParticipants() {
  return Math.floor(Math.random() * 301) + 80;
}

function createEvent(message: string): JourneyExecutionEvent {
  return {
    id: `event-${Math.random().toString(36).slice(2, 10)}`,
    message,
    timestamp: new Date().toISOString()
  };
}

function getTemplateById(templateId: string) {
  return emailTemplates.find((template) => template.id === templateId) ?? emailTemplates[0];
}

function getEmailPreview(step: JourneyStep) {
  const template = getTemplateById(step.templateId);

  return {
    subject: step.overrideSubject && step.subjectOverride.trim() ? step.subjectOverride : renderEmailTemplate(template.subject),
    body: step.overrideMessage && step.messageOverride.trim() ? step.messageOverride : renderEmailTemplate(template.body)
  };
}

function createInitialJourneys(): Journey[] {
  const welcomeSteps = [createStep("Send Email", 1), createStep("Wait", 2), createStep("Create Task", 3)];
  const reminderEmail = createStep("Send Email", 1);
  reminderEmail.templateId = "customer-re-engagement";
  const reminderTask = createStep("Create Task", 2);
  reminderTask.taskTitle = "Call inactive customer";
  reminderTask.priority = "High";

  return [
    {
      id: "journey-1",
      name: "Lead Welcome Flow",
      company: "Spearhead Consulting AB",
      audience: "Leads",
      trigger: "Lead created",
      participants: randomParticipants(),
      status: "Active",
      steps: welcomeSteps,
      executionLog: [createEvent("Journey activated and ready to run.")],
      simulationState: "idle"
    },
    {
      id: "journey-2",
      name: "Inactive Customer Reminder",
      company: "Implema BI AB",
      audience: "Customers",
      trigger: "Customer inactive (60 days)",
      participants: randomParticipants(),
      status: "Draft",
      steps: [reminderEmail, reminderTask],
      executionLog: [createEvent("Draft saved. Activation required before execution.")],
      simulationState: "idle"
    }
  ];
}

function statusTone(status: CampaignStatus | JourneyStatus) {
  if (status === "Active") {
    return "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300";
  }

  if (status === "Scheduled") {
    return "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300";
  }

  return "bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300";
}

function audienceTone(audience: Audience) {
  return audience === "Leads"
    ? "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300"
    : "bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300";
}

export function EmailCampaignsView({
  initialTab = "Campaigns",
  initialJourneyBuilderOpen = false
}: {
  initialTab?: EmailCampaignsTab;
  initialJourneyBuilderOpen?: boolean;
}) {
  const initialSteps = useMemo(() => [createStep("Send Email", 1), createStep("Wait", 2), createStep("Create Task", 3)], []);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const pathname = location.pathname;
  const requestedJourneyBuilderOpen = searchParams.get("builder") === "1";
  const requestedTab =
    searchParams.get("view") === "journeys" || requestedJourneyBuilderOpen ? "Customer Journeys" : "Campaigns";
  const [activeTab, setActiveTab] = useState<EmailCampaignsTab>(initialTab);
  const [companyFilter, setCompanyFilter] = useState<Company | "All Companies">("All Companies");
  const [campaignsState, setCampaignsState] = useState<Campaign[]>([]);
  const [campaignsLoading, setCampaignsLoading] = useState(true);
  const [campaignModalOpen, setCampaignModalOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [campaignForm, setCampaignForm] = useState<CampaignForm>(campaignDefaults);
  const [campaignFeedback, setCampaignFeedback] = useState<string | null>(null);
  const [campaignError, setCampaignError] = useState<string | null>(null);
  const [campaignSaving, setCampaignSaving] = useState(false);
  const [campaignActionLoadingId, setCampaignActionLoadingId] = useState<string | null>(null);
  const [deleteModalCampaign, setDeleteModalCampaign] = useState<Campaign | null>(null);
  const [campaignsPage, setCampaignsPage] = useState(1);
  const [campaignsPageSize, setCampaignsPageSize] = useState<PageSizeOption>(25);
  const [campaignSortKey, setCampaignSortKey] = useState<CampaignSortKey>("date");
  const [campaignSortDirection, setCampaignSortDirection] = useState<"asc" | "desc">("desc");
  const [journeyBuilderOpen, setJourneyBuilderOpen] = useState(initialJourneyBuilderOpen);
  const [journeyForm, setJourneyForm] = useState<JourneyForm>(journeyDefaults);
  const [journeysState, setJourneysState] = useState<Journey[]>(() => createInitialJourneys());
  const [steps, setSteps] = useState<JourneyStep[]>(initialSteps);
  const [openStepId, setOpenStepId] = useState<string | null>(initialSteps[0]?.id ?? null);
  const [newStepType, setNewStepType] = useState<StepType>("Send Email");
  const runningJourneysRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (openStepId && !steps.some((step) => step.id === openStepId) && steps[0]) {
      setOpenStepId(steps[0].id);
    }
  }, [openStepId, steps]);

  useEffect(() => {
    setActiveTab(requestedTab);
    setJourneyBuilderOpen(requestedJourneyBuilderOpen);
  }, [requestedJourneyBuilderOpen, requestedTab]);

  useEffect(() => {
    function loadCampaigns() {
      setCampaignsLoading(true);
      try {
        setCampaignsState(emailCampaignsService.list());
        setCampaignError(null);
      } catch {
        setCampaignError("Unable to load campaigns.");
      } finally {
        setCampaignsLoading(false);
      }
    }

    loadCampaigns();
  }, []);

  useEffect(() => {
    const currentSearch = searchParams.toString();
    const nextParams = new URLSearchParams(currentSearch);

    if (activeTab === "Customer Journeys" || journeyBuilderOpen) {
      nextParams.set("view", "journeys");
    } else {
      nextParams.delete("view");
    }

    if (journeyBuilderOpen) {
      nextParams.set("builder", "1");
    } else {
      nextParams.delete("builder");
    }

    const nextQuery = nextParams.toString();
    const currentQuery = currentSearch;

    if (nextQuery !== currentQuery) {
      navigate(nextQuery ? `${pathname}?${nextQuery}` : pathname, { replace: true });
    }
  }, [activeTab, journeyBuilderOpen, navigate, pathname, searchParams]);

  useEffect(() => {
    const timeouts: number[] = [];

    journeysState.forEach((journey) => {
      if (journey.status !== "Active" || journey.simulationState !== "idle" || runningJourneysRef.current.has(journey.id)) {
        return;
      }

      runningJourneysRef.current.add(journey.id);

      setJourneysState((current) =>
        current.map((entry) =>
          entry.id === journey.id
            ? {
                ...entry,
                simulationState: "running",
                executionLog: [...entry.executionLog, createEvent(`Journey started from trigger "${entry.trigger}".`)]
              }
            : entry
        )
      );

      let elapsed = 300;
      journey.steps.forEach((step, index) => {
        elapsed += step.type === "Wait" ? 900 : 450;

        const timeout = window.setTimeout(() => {
          setJourneysState((current) =>
            current.map((entry) => {
              if (entry.id !== journey.id) {
                return entry;
              }

              let message = `${step.type} step completed.`;
              if (step.type === "Send Email") {
                message = `Email sent: ${getEmailPreview(step).subject}`;
              } else if (step.type === "Wait") {
                message = `Waited ${step.durationValue} ${step.durationUnit.toLowerCase()}.`;
              } else if (step.type === "Create Task") {
                message = `Task created: ${step.taskTitle || "Follow-up task"}`;
              }

              return {
                ...entry,
                simulationState: index === entry.steps.length - 1 ? "completed" : "running",
                lastRunAt: new Date().toISOString(),
                executionLog: [...entry.executionLog, createEvent(message)]
              };
            })
          );

          if (index === journey.steps.length - 1) {
            runningJourneysRef.current.delete(journey.id);
          }
        }, elapsed);

        timeouts.push(timeout);
      });
    });

    return () => {
      timeouts.forEach((timeout) => window.clearTimeout(timeout));
    };
  }, [journeysState]);

  const filteredCampaigns = useMemo(
    () =>
      companyFilter === "All Companies"
        ? campaignsState
        : campaignsState.filter((campaign) => campaign.company === companyFilter),
    [campaignsState, companyFilter]
  );
  const sortedCampaigns = useMemo(() => {
    const direction = campaignSortDirection === "asc" ? 1 : -1;

    return [...filteredCampaigns].sort((left, right) => {
      const leftValue = left[campaignSortKey];
      const rightValue = right[campaignSortKey];

      if (typeof leftValue === "number" && typeof rightValue === "number") {
        return (leftValue - rightValue) * direction;
      }

      return String(leftValue).localeCompare(String(rightValue), undefined, { sensitivity: "base" }) * direction;
    });
  }, [campaignSortDirection, campaignSortKey, filteredCampaigns]);
  const campaignsEffectivePageSize = campaignsPageSize === "All" ? Math.max(sortedCampaigns.length, 1) : campaignsPageSize;
  const paginatedCampaigns = sortedCampaigns.slice((campaignsPage - 1) * campaignsEffectivePageSize, campaignsPage * campaignsEffectivePageSize);
  const campaignsTotalPages = Math.max(1, Math.ceil(sortedCampaigns.length / campaignsEffectivePageSize));
  const campaignColumns: DataTableColumn[] = [
    { key: "name", label: "Campaign Name", sortable: true, sortDirection: campaignSortKey === "name" ? campaignSortDirection : null, onSort: () => handleCampaignSort("name") },
    { key: "company", label: "Company", sortable: true, sortDirection: campaignSortKey === "company" ? campaignSortDirection : null, onSort: () => handleCampaignSort("company") },
    { key: "audience", label: "Audience", sortable: true, sortDirection: campaignSortKey === "audience" ? campaignSortDirection : null, onSort: () => handleCampaignSort("audience") },
    { key: "recipients", label: "Recipients", sortable: true, sortDirection: campaignSortKey === "recipients" ? campaignSortDirection : null, onSort: () => handleCampaignSort("recipients") },
    { key: "openRate", label: "Open Rate", sortable: true, sortDirection: campaignSortKey === "openRate" ? campaignSortDirection : null, onSort: () => handleCampaignSort("openRate") },
    { key: "clickRate", label: "Click Rate", sortable: true, sortDirection: campaignSortKey === "clickRate" ? campaignSortDirection : null, onSort: () => handleCampaignSort("clickRate") },
    { key: "status", label: "Status", sortable: true, sortDirection: campaignSortKey === "status" ? campaignSortDirection : null, onSort: () => handleCampaignSort("status") },
    { key: "date", label: "Date", sortable: true, sortDirection: campaignSortKey === "date" ? campaignSortDirection : null, onSort: () => handleCampaignSort("date") },
    { key: "actions", label: "Actions" }
  ];

  const selectedJourney = useMemo(
    () => journeysState.find((journey) => journey.id === journeyForm.id),
    [journeyForm.id, journeysState]
  );

  useEffect(() => {
    setCampaignsPage((current) => Math.min(current, campaignsTotalPages));
  }, [campaignsTotalPages]);

  function updateCampaign<K extends keyof CampaignForm>(key: K, value: CampaignForm[K]) {
    setCampaignForm((current) => ({ ...current, [key]: value }));
  }

  function handleCampaignSort(nextKey: CampaignSortKey) {
    setCampaignsPage(1);
    if (campaignSortKey === nextKey) {
      setCampaignSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }

    setCampaignSortKey(nextKey);
    setCampaignSortDirection("asc");
  }

  function handleCampaignPageSizeChange(value: string) {
    setCampaignsPageSize(value === "All" ? "All" : Number(value) as Exclude<PageSizeOption, "All">);
    setCampaignsPage(1);
  }

  function updateJourney<K extends keyof JourneyForm>(key: K, value: JourneyForm[K]) {
    setJourneyForm((current) => ({ ...current, [key]: value }));
  }

  function updateStep(stepId: string, patch: Partial<JourneyStep>) {
    setSteps((current) => current.map((step) => (step.id === stepId ? { ...step, ...patch } : step)));
  }

  function resetCampaignModal() {
    setCampaignModalOpen(false);
    setPreviewOpen(false);
    setCampaignForm(campaignDefaults);
  }

  function createCampaign() {
    const currentUser = getCurrentUser();
    setCampaignSaving(true);
    setCampaignFeedback(null);
    setCampaignError(null);

    try {
      const campaign = emailCampaignsService.create(campaignForm, currentUser?.name ?? "Admin");
      setCampaignsState((current) => [campaign, ...current]);
      setCampaignFeedback("Campaign created successfully");
      resetCampaignModal();
    } catch {
      setCampaignError("Unable to create campaign.");
    } finally {
      setCampaignSaving(false);
    }
  }

  function editCampaign(campaignId: string) {
    navigate(`/communication/email-campaigns/edit?id=${campaignId}`);
  }

  function duplicateCampaign(campaign: Campaign) {
    const currentUser = getCurrentUser();
    setCampaignActionLoadingId(campaign.id);
    setCampaignFeedback(null);
    setCampaignError(null);

    try {
      const duplicatedCampaign = emailCampaignsService.duplicate(campaign.id, currentUser?.name ?? "Admin");
      if (!duplicatedCampaign) {
        setCampaignError("Unable to duplicate campaign.");
        return;
      }

      setCampaignsState((current) => [duplicatedCampaign, ...current]);
      navigate(`/communication/email-campaigns/edit?id=${duplicatedCampaign.id}&notice=duplicated`);
    } catch {
      setCampaignError("Unable to duplicate campaign.");
    } finally {
      setCampaignActionLoadingId(null);
    }
  }

  function deleteCampaign() {
    if (!deleteModalCampaign) {
      return;
    }

    setCampaignActionLoadingId(deleteModalCampaign.id);
    setCampaignFeedback(null);
    setCampaignError(null);

    try {
      const deletedCampaign = emailCampaignsService.remove(deleteModalCampaign.id);
      if (!deletedCampaign) {
        setCampaignError("Unable to delete campaign.");
        return;
      }

      setCampaignsState((current) => current.filter((campaign) => campaign.id !== deleteModalCampaign.id));
      setCampaignFeedback("Campaign deleted successfully");
      setDeleteModalCampaign(null);
    } catch {
      setCampaignError("Unable to delete campaign.");
    } finally {
      setCampaignActionLoadingId(null);
    }
  }

  function openJourneyBuilder(journey?: Journey) {
    if (!journey) {
      const nextSteps = [createStep("Send Email", 1), createStep("Wait", 2), createStep("Create Task", 3)];
      setJourneyForm(journeyDefaults);
      setSteps(nextSteps);
      setOpenStepId(nextSteps[0].id);
      setJourneyBuilderOpen(true);
      return;
    }

    setJourneyForm({
      id: journey.id,
      name: journey.name,
      company: journey.company,
      audience: journey.audience,
      trigger: journey.trigger
    });
    setSteps(journey.steps);
    setOpenStepId(journey.steps[0]?.id ?? null);
    setJourneyBuilderOpen(true);
  }

  function addStep() {
    const nextStep = createStep(newStepType, steps.length + 1);
    setSteps((current) => [...current, nextStep]);
    setOpenStepId(nextStep.id);
  }

  function toggleStep(stepId: string) {
    setOpenStepId((current) => (current === stepId ? null : stepId));
  }

  function upsertJourney(status: JourneyStatus) {
    const nextJourneyId = journeyForm.id ?? `journey-${Date.now()}`;

    setJourneysState((current) => {
      const existing = current.find((journey) => journey.id === nextJourneyId);
      const nextJourney: Journey = {
        id: nextJourneyId,
        name: journeyForm.name,
        company: journeyForm.company,
        audience: journeyForm.audience,
        trigger: journeyForm.trigger,
        participants: existing?.participants ?? randomParticipants(),
        status,
        steps,
        executionLog: [
          ...(existing?.executionLog ?? []),
          createEvent(status === "Active" ? "Journey activated." : "Journey saved as draft.")
        ],
        simulationState: "idle",
        lastRunAt: existing?.lastRunAt
      };

      if (existing) {
        return current.map((journey) => (journey.id === nextJourneyId ? nextJourney : journey));
      }

      return [nextJourney, ...current];
    });

    setJourneyForm((current) => ({ ...current, id: nextJourneyId }));
  }

  const actions = (
    <>
      <Button variant="secondary">
        <Filter className="mr-2 h-4 w-4" />
        Filter Overview
      </Button>
      <Button onClick={() => setCampaignModalOpen(true)}>
        <MailPlus className="mr-2 h-4 w-4" />
        New Campaign
      </Button>
    </>
  );

  return (
    <>
      <PageShell title="Email Campaigns" actions={actions}>
        <Tabs tabs={["Campaigns", "Customer Journeys"]} active={activeTab} onChange={(value) => setActiveTab(value as EmailCampaignsTab)} />

        {activeTab === "Campaigns" ? (
          <div className="space-y-6">
            {campaignFeedback ? (
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{campaignFeedback}</div>
            ) : null}
            {campaignError ? (
              <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{campaignError}</div>
            ) : null}
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {campaignStats.map((stat) => (
                <Card key={stat.label}>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="mt-3 text-3xl font-semibold tracking-tight text-foreground">{stat.value}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{stat.meta}</p>
                </Card>
              ))}
            </div>

            <DataTable columns={campaignColumns}>
              {campaignsLoading ? (
                <TableRow>
                  <td className="border-b border-border px-4 py-3 text-sm text-muted-foreground" colSpan={9}>
                    Loading campaigns...
                  </td>
                </TableRow>
              ) : paginatedCampaigns.map((campaign) => (
                <TableRow key={campaign.id}>
                  <TableCell className="font-medium">{campaign.name}</TableCell>
                  <TableCell>{campaign.company}</TableCell>
                  <TableCell>
                    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium", audienceTone(campaign.audience))}>
                      {campaign.audience}
                    </span>
                  </TableCell>
                  <TableCell>{campaign.recipients.toLocaleString()}</TableCell>
                  <TableCell>{campaign.openRate}</TableCell>
                  <TableCell>{campaign.clickRate}</TableCell>
                  <TableCell>
                    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium", statusTone(campaign.status))}>
                      {campaign.status}
                    </span>
                  </TableCell>
                  <TableCell>{formatDate(campaign.date)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        className="h-9 px-2"
                        aria-label={`Edit ${campaign.name}`}
                        title="Edit Campaign"
                        disabled={campaignActionLoadingId === campaign.id}
                        onClick={() => editCampaign(campaign.id)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        className="h-9 px-2"
                        aria-label={`Duplicate ${campaign.name}`}
                        title="Duplicate Campaign"
                        disabled={campaignActionLoadingId === campaign.id}
                        onClick={() => duplicateCampaign(campaign)}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        className="h-9 px-2"
                        aria-label={`Delete ${campaign.name}`}
                        title="Delete Campaign"
                        disabled={campaignActionLoadingId === campaign.id}
                        onClick={() => setDeleteModalCampaign(campaign)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </DataTable>
            {!campaignsLoading ? (
              <DataTableFooter
                totalItems={sortedCampaigns.length}
                page={campaignsPage}
                totalPages={campaignsTotalPages}
                pageSize={campaignsPageSize}
                onPageSizeChange={handleCampaignPageSizeChange}
                onPrevious={() => setCampaignsPage((value) => value - 1)}
                onNext={() => setCampaignsPage((value) => value + 1)}
              />
            ) : null}
          </div>
        ) : journeyBuilderOpen ? (
          <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-foreground">Customer Journeys</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Build automated onboarding, follow-ups, and lifecycle moments from CRM-driven triggers.
                </p>
              </div>

              <Button variant="secondary" onClick={() => setJourneyBuilderOpen(false)}>
                Back to Journeys
              </Button>
            </div>

            <Card>
              <CardHeader title="Journey Setup" meta="Define the journey basics before adding automation steps." />
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <Input value={journeyForm.name} onChange={(event) => updateJourney("name", event.target.value)} placeholder="Journey Name" />
                <Select value={journeyForm.company} onChange={(event) => updateJourney("company", event.target.value as Company)}>
                  {companies.map((company) => (
                    <option key={company} value={company}>
                      {company}
                    </option>
                  ))}
                </Select>
                <Select value={journeyForm.audience} onChange={(event) => updateJourney("audience", event.target.value as Audience)}>
                  <option value="Leads">Leads</option>
                  <option value="Customers">Customers</option>
                </Select>
                <Select value={journeyForm.trigger} onChange={(event) => updateJourney("trigger", event.target.value)}>
                  {journeyTriggers.map((trigger) => (
                    <option key={trigger} value={trigger}>
                      {trigger}
                    </option>
                  ))}
                </Select>
              </div>
            </Card>

            <Card>
              <CardHeader title="Journey Flow" meta="Configure each step in the order it should happen." />

              <div className="space-y-4">
                <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-4">
                  <div className="flex items-start gap-3">
                    <div className="rounded-2xl bg-card p-3 shadow-sm">
                      <Workflow className="h-5 w-5 text-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">Trigger: {journeyForm.trigger}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {journeyForm.company} journey for {journeyForm.audience.toLowerCase()} enters the flow when this CRM event occurs.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-0">
                  {steps.map((step, index) => {
                    const Icon = stepIcon(step.type);
                    const isOpen = openStepId === step.id;
                    const emailPreview = getEmailPreview(step);

                    return (
                      <div key={step.id} className="relative pl-10">
                        {index < steps.length - 1 ? (
                          <div className="absolute left-[1.1rem] top-14 h-[calc(100%-1rem)] w-px bg-border" />
                        ) : null}

                        <div className="absolute left-0 top-6 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card shadow-sm">
                          <Icon className="h-4 w-4 text-foreground" />
                        </div>

                        <Card className="mb-4">
                          <button
                            type="button"
                            className="flex w-full flex-col gap-4 text-left lg:flex-row lg:items-start lg:justify-between"
                            onClick={() => toggleStep(step.id)}
                            aria-expanded={isOpen}
                            aria-controls={`journey-step-${step.id}`}
                          >
                            <div>
                              <p className="text-sm font-semibold text-foreground">{step.type}</p>
                              <p className="mt-1 text-sm text-muted-foreground">{step.description}</p>
                              {step.type === "Send Email" ? (
                                <p className="mt-3 text-xs text-muted-foreground">Template: {getTemplateById(step.templateId).name}</p>
                              ) : null}
                              {step.type === "Wait" ? (
                                <p className="mt-3 text-xs text-muted-foreground">
                                  Delay: {step.durationValue} {step.durationUnit}
                                </p>
                              ) : null}
                              {step.type === "Create Task" ? (
                                <p className="mt-3 text-xs text-muted-foreground">
                                  Task: {step.taskTitle || "Follow-up task"} assigned to {step.assignUser}
                                </p>
                              ) : null}
                            </div>
                            <span className="inline-flex h-9 items-center rounded-xl px-3 text-sm font-medium text-muted-foreground transition-all hover:bg-muted/70 hover:text-foreground">
                              <Settings2 className="mr-2 h-4 w-4" />
                              Settings
                            </span>
                          </button>

                          <div
                            id={`journey-step-${step.id}`}
                            className={cn(
                              "overflow-hidden transition-[max-height,opacity,margin] duration-300 ease-out",
                              isOpen ? "mt-5 max-h-[1000px] opacity-100" : "max-h-0 opacity-0"
                            )}
                          >
                            <div className="space-y-5 pb-1">
                              {step.type === "Send Email" ? (
                                <>
                                  <div className="grid gap-4 md:grid-cols-2">
                                    <div className="md:col-span-2">
                                      <p className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">Template</p>
                                      <Select value={step.templateId} onChange={(event) => updateStep(step.id, { templateId: event.target.value })}>
                                        {emailTemplates.map((template) => (
                                          <option key={template.id} value={template.id}>
                                            {template.name}
                                          </option>
                                        ))}
                                      </Select>
                                    </div>
                                  </div>
                                  <div className="rounded-2xl border border-border bg-muted/30 p-4">
                                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Preview</p>
                                    <p className="mt-3 text-sm font-semibold text-foreground">{emailPreview.subject}</p>
                                    <div className="mt-3 whitespace-pre-wrap rounded-2xl border border-border bg-card p-4 text-sm leading-6 text-foreground">
                                      {emailPreview.body}
                                    </div>
                                  </div>
                                  <div className="grid gap-4 md:grid-cols-2">
                                    <label className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground">
                                      <input
                                        type="checkbox"
                                        checked={step.overrideSubject}
                                        onChange={(event) =>
                                          updateStep(step.id, {
                                            overrideSubject: event.target.checked,
                                            subjectOverride: event.target.checked ? step.subjectOverride : ""
                                          })
                                        }
                                      />
                                      Override Subject
                                    </label>
                                    <label className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground">
                                      <input
                                        type="checkbox"
                                        checked={step.overrideMessage}
                                        onChange={(event) =>
                                          updateStep(step.id, {
                                            overrideMessage: event.target.checked,
                                            messageOverride: event.target.checked ? step.messageOverride : ""
                                          })
                                        }
                                      />
                                      Override Message
                                    </label>
                                  </div>
                                  <div className="grid gap-4 md:grid-cols-2">
                                    {step.overrideSubject ? (
                                      <Input
                                        value={step.subjectOverride}
                                        onChange={(event) => updateStep(step.id, { subjectOverride: event.target.value })}
                                        placeholder="Custom subject"
                                      />
                                    ) : null}
                                    {step.overrideMessage ? (
                                      <textarea
                                        value={step.messageOverride}
                                        onChange={(event) => updateStep(step.id, { messageOverride: event.target.value })}
                                        placeholder="Custom message"
                                        className="min-h-[140px] rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-slate-300 focus:ring-2 focus:ring-slate-200 md:col-span-2 dark:focus:border-slate-600 dark:focus:ring-slate-800"
                                      />
                                    ) : null}
                                  </div>
                                </>
                              ) : null}

                              {step.type === "Wait" ? (
                                <div className="grid gap-4 md:grid-cols-2">
                                  <Input
                                    type="number"
                                    min="1"
                                    value={step.durationValue}
                                    onChange={(event) => updateStep(step.id, { durationValue: event.target.value })}
                                    placeholder="Number"
                                  />
                                  <Select value={step.durationUnit} onChange={(event) => updateStep(step.id, { durationUnit: event.target.value as WaitUnit })}>
                                    <option value="Hours">Hours</option>
                                    <option value="Days">Days</option>
                                  </Select>
                                </div>
                              ) : null}

                              {step.type === "Create Task" ? (
                                <div className="grid gap-4 md:grid-cols-2">
                                  <Input
                                    value={step.taskTitle}
                                    onChange={(event) => updateStep(step.id, { taskTitle: event.target.value })}
                                    placeholder="Task Title"
                                  />
                                  <Select value={step.assignUser} onChange={(event) => updateStep(step.id, { assignUser: event.target.value })}>
                                    {users.map((user) => (
                                      <option key={user} value={user}>
                                        {user}
                                      </option>
                                    ))}
                                  </Select>
                                  <Input
                                    type="number"
                                    min="0"
                                    value={step.dueAfterDays}
                                    onChange={(event) => updateStep(step.id, { dueAfterDays: event.target.value })}
                                    placeholder="Due after X days"
                                  />
                                  <Select
                                    value={step.priority}
                                    onChange={(event) => updateStep(step.id, { priority: event.target.value as TaskPriority })}
                                  >
                                    <option value="Low">Low</option>
                                    <option value="Medium">Medium</option>
                                    <option value="High">High</option>
                                  </Select>
                                </div>
                              ) : null}
                            </div>
                          </div>
                        </Card>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-4">
                  <div className="flex flex-col gap-3 md:flex-row">
                    <Select value={newStepType} onChange={(event) => setNewStepType(event.target.value as StepType)}>
                      {["Send Email", "Wait", "Create Task"].map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </Select>
                    <Button onClick={addStep}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Step
                    </Button>
                  </div>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader title="Journey Execution" meta="Only active journeys run the mock step engine." />
              {selectedJourney ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <Badge>{selectedJourney.status}</Badge>
                    <Badge>
                      {selectedJourney.simulationState === "running"
                        ? "In Progress"
                        : selectedJourney.simulationState === "completed"
                          ? "Completed"
                          : selectedJourney.status === "Active"
                            ? "Waiting"
                            : "Draft"}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {selectedJourney.lastRunAt ? `Last run ${formatDate(selectedJourney.lastRunAt)}` : "No run completed yet"}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {selectedJourney.executionLog
                      .slice()
                      .reverse()
                      .map((event) => (
                        <div key={event.id} className="rounded-2xl border border-border bg-muted/30 px-4 py-3">
                          <p className="text-sm text-foreground">{event.message}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{new Date(event.timestamp).toLocaleString()}</p>
                        </div>
                      ))}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Save or activate this journey to store it and start mock execution tracking.</p>
              )}
            </Card>

            <div className="flex flex-col justify-end gap-3 sm:flex-row">
              <Button variant="secondary" onClick={() => upsertJourney("Draft")}>
                Save Draft
              </Button>
              <Button onClick={() => upsertJourney("Active")}>Activate Journey</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-foreground">Customer Journeys</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Automate onboarding, follow-ups, and lifecycle moments using CRM-driven triggers.
                </p>
              </div>

              <Button onClick={() => openJourneyBuilder()}>
                <Plus className="mr-2 h-4 w-4" />
                New Journey
              </Button>
            </div>

            <div className="grid gap-4 xl:grid-cols-2">
              {journeysState.map((journey) => (
                <Card key={journey.id}>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-base font-semibold text-foreground">{journey.name}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{journey.company}</p>
                    </div>
                    <Badge>{journey.status}</Badge>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">Trigger</p>
                      <p className="mt-1 text-sm text-foreground">{journey.trigger}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">Audience</p>
                      <p className="mt-1 text-sm text-foreground">{journey.audience}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">Steps Count</p>
                      <p className="mt-1 text-sm text-foreground">{journey.steps.length}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">Participants</p>
                      <p className="mt-1 text-sm text-foreground">{journey.participants}</p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium", audienceTone(journey.audience))}>
                      {journey.audience}
                    </span>
                    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium", statusTone(journey.status))}>
                      {journey.status}
                    </span>
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-500/15 dark:text-slate-300">
                      {journey.steps.length} Steps
                    </span>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3">
                    <p className="text-xs text-muted-foreground">
                      {journey.simulationState === "running"
                        ? "Executing active journey"
                        : journey.lastRunAt
                          ? `Last activity ${formatDate(journey.lastRunAt)}`
                          : "No execution yet"}
                    </p>
                    <Button variant="secondary" onClick={() => openJourneyBuilder(journey)}>
                      <Pencil className="mr-2 h-4 w-4" />
                      Open Journey
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </PageShell>

      <Modal open={campaignModalOpen} title="New Campaign" onClose={resetCampaignModal}>
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <Input value={campaignForm.name} onChange={(event) => updateCampaign("name", event.target.value)} placeholder="Campaign Name" />
            <Select value={campaignForm.company} onChange={(event) => updateCampaign("company", event.target.value as Company)}>
              {companies.map((company) => (
                <option key={company} value={company}>
                  {company}
                </option>
              ))}
            </Select>
            <Select value={campaignForm.audience} onChange={(event) => updateCampaign("audience", event.target.value as Audience)}>
              <option value="Leads">Leads</option>
              <option value="Customers">Customers</option>
            </Select>
            <Input value={campaignForm.subject} onChange={(event) => updateCampaign("subject", event.target.value)} placeholder="Subject Line" />
            <Input
              className="md:col-span-2"
              value={campaignForm.previewText}
              onChange={(event) => updateCampaign("previewText", event.target.value)}
              placeholder="Preview Text"
            />
          </div>

          <Card className="p-4">
            <CardHeader title="Email Builder" meta="Write the message and attach simple content blocks." />
            <div className="space-y-4">
              <textarea
                value={campaignForm.content}
                onChange={(event) => updateCampaign("content", event.target.value)}
                placeholder="Write your campaign email here..."
                className="min-h-[180px] w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-slate-300 focus:ring-2 focus:ring-slate-200 dark:focus:border-slate-600 dark:focus:ring-slate-800"
              />
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary">
                  <ImagePlus className="mr-2 h-4 w-4" />
                  Add Image
                </Button>
                <Button variant="secondary">
                  <Link2 className="mr-2 h-4 w-4" />
                  Add Link
                </Button>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <CardHeader title="Scheduling" meta="Choose whether the campaign should send immediately or later." />
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {(["Send Now", "Schedule"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => updateCampaign("scheduleMode", mode)}
                    className={cn(
                      "rounded-xl px-4 py-2 text-sm font-medium transition-all",
                      campaignForm.scheduleMode === mode
                        ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                        : "border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              {campaignForm.scheduleMode === "Schedule" ? (
                <Input
                  type="datetime-local"
                  value={campaignForm.scheduledAt}
                  onChange={(event) => updateCampaign("scheduledAt", event.target.value)}
                />
              ) : null}
            </div>
          </Card>

          <div className="flex flex-col justify-end gap-3 sm:flex-row">
            <Button variant="secondary" onClick={createCampaign} disabled={campaignSaving}>
              {campaignSaving ? "Saving..." : "Save Draft"}
            </Button>
            <Button variant="secondary" onClick={() => setPreviewOpen(true)}>
              <FileText className="mr-2 h-4 w-4" />
              Preview
            </Button>
            <Button onClick={createCampaign} disabled={campaignSaving}>
              <CalendarClock className="mr-2 h-4 w-4" />
              {campaignSaving ? "Saving..." : "Send Campaign"}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={previewOpen} title="Campaign Preview" onClose={() => setPreviewOpen(false)}>
        <div className="space-y-5">
          <Card className="p-5">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Subject</p>
            <p className="mt-2 text-base font-semibold text-foreground">
              {campaignForm.subject || "Your campaign subject will appear here"}
            </p>

            <p className="mt-5 text-xs uppercase tracking-wide text-muted-foreground">Preview Text</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {campaignForm.previewText || "Your preview text will appear here"}
            </p>

            <p className="mt-5 text-xs uppercase tracking-wide text-muted-foreground">Email Body</p>
            <div className="mt-2 rounded-2xl border border-border bg-muted/30 p-4 text-sm leading-6 text-foreground whitespace-pre-wrap">
              {campaignForm.content || "Your campaign content preview will appear here."}
            </div>
          </Card>
        </div>
      </Modal>

      <Modal open={Boolean(deleteModalCampaign)} title="Delete Campaign" onClose={() => setDeleteModalCampaign(null)}>
        <div className="space-y-6">
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Are you sure you want to delete this campaign?</p>
            {deleteModalCampaign?.status === "Active" ? (
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
                This campaign is currently active. Deleting it will immediately remove it from the active campaign list.
              </div>
            ) : null}
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setDeleteModalCampaign(null)} disabled={campaignActionLoadingId === deleteModalCampaign?.id}>
              Cancel
            </Button>
            <Button onClick={deleteCampaign} disabled={campaignActionLoadingId === deleteModalCampaign?.id}>
              {campaignActionLoadingId === deleteModalCampaign?.id ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
