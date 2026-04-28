"use client";

import { useMemo, useState } from "react";
import { Copy, Eye, MessageSquareText, Pencil, Plus, ReceiptText, Trash2 } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { DataTable, DataTableFooter, TableCell, TableRow, type DataTableColumn, type PageSizeOption } from "@/components/ui/table";
import { Tabs } from "@/components/ui/tabs";
import { getCurrentUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

type SmsAudience = "Customers" | "Leads";
type SmsCampaignStatus = "Draft" | "Scheduled" | "Sent";

type SmsTemplate = {
  id: string;
  name: string;
  text: string;
};

type SmsCampaign = {
  id: string;
  name: string;
  templateName: string;
  audience: SmsAudience;
  recipients: number;
  status: SmsCampaignStatus;
  date: string;
  delivery: string;
  cost: string;
  message: string;
  createdBy?: string;
  createdAt?: string;
};

type SmsCampaignForm = {
  name: string;
  templateId: string;
  message: string;
  audience: SmsAudience;
  scheduleDate: string;
  scheduleTime: string;
};

type SmsTemplateForm = {
  name: string;
  message: string;
};
type SmsCampaignSortKey = "name" | "templateName" | "audience" | "recipients" | "status" | "date" | "delivery" | "cost";

const smsRatePerMessage = 0.3;

const initialTemplates: SmsTemplate[] = [
  {
    id: "welcome-message",
    name: "Welcome Message",
    text: "Welcome to CoreChange CRM. We are glad to have you with us."
  },
  {
    id: "payment-reminder",
    name: "Payment Reminder",
    text: "Reminder: Your invoice is due. Please complete payment."
  }
];

const initialCampaigns: SmsCampaign[] = [
  {
    id: "sms-campaign-1",
    name: "Welcome Campaign",
    templateName: "Welcome Message",
    audience: "Customers",
    recipients: 120,
    status: "Sent",
    date: "2026-01-10",
    delivery: "118 successful",
    cost: "36.00 SEK",
    message: "Welcome to CoreChange CRM. We are glad to have you with us."
  },
  {
    id: "sms-campaign-2",
    name: "Invoice Reminder",
    templateName: "Payment Reminder",
    audience: "Customers",
    recipients: 50,
    status: "Scheduled",
    date: "2026-01-16 14:00",
    delivery: "-",
    cost: "-",
    message: "Reminder: Your invoice is due. Please complete payment."
  }
];

const campaignStats = [
  { label: "Sent SMS", value: "247", meta: "Messages already pushed" },
  { label: "Delivered", value: "243", meta: "98.4% delivery rate" },
  { label: "Failed", value: "4", meta: "1.6% could not deliver" },
  { label: "Total Cost", value: "74.10 SEK", meta: "Current SMS spend" }
];

const campaignDefaults: SmsCampaignForm = {
  name: "",
  templateId: "",
  message: "",
  audience: "Customers",
  scheduleDate: "",
  scheduleTime: ""
};

const templateDefaults: SmsTemplateForm = {
  name: "",
  message: ""
};

function countSmsSegments(message: string) {
  return Math.max(1, Math.ceil(Math.max(message.length, 1) / 160));
}

function statusTone(status: SmsCampaignStatus) {
  if (status === "Sent") {
    return "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300";
  }

  if (status === "Scheduled") {
    return "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300";
  }

  return "bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300";
}

function audienceTone(audience: SmsAudience) {
  return audience === "Leads"
    ? "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300"
    : "bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300";
}

export function SmsCampaignsView() {
  const [goodsModalOpen, setGoodsModalOpen] = useState(false);
  const [campaignModalOpen, setCampaignModalOpen] = useState(false);
  const [goodsTab, setGoodsTab] = useState("Templates");
  const [templates, setTemplates] = useState<SmsTemplate[]>(initialTemplates);
  const [campaigns, setCampaigns] = useState<SmsCampaign[]>(initialCampaigns);
  const [campaignForm, setCampaignForm] = useState<SmsCampaignForm>(campaignDefaults);
  const [templateForm, setTemplateForm] = useState<SmsTemplateForm>(templateDefaults);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [selectedCampaign, setSelectedCampaign] = useState<SmsCampaign | null>(null);
  const [deleteCampaignTarget, setDeleteCampaignTarget] = useState<SmsCampaign | null>(null);
  const [deleteTemplateTarget, setDeleteTemplateTarget] = useState<SmsTemplate | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeOption>(25);
  const [sortKey, setSortKey] = useState<SmsCampaignSortKey>("date");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  const selectedTemplate = useMemo(
    () => templates.find((template) => template.id === campaignForm.templateId) ?? null,
    [campaignForm.templateId, templates]
  );
  const sortedCampaigns = useMemo(() => {
    const direction = sortDirection === "asc" ? 1 : -1;
    return [...campaigns].sort((left, right) => {
      const leftValue = left[sortKey];
      const rightValue = right[sortKey];
      if (typeof leftValue === "number" && typeof rightValue === "number") {
        return (leftValue - rightValue) * direction;
      }
      return String(leftValue).localeCompare(String(rightValue), undefined, { sensitivity: "base" }) * direction;
    });
  }, [campaigns, sortDirection, sortKey]);
  const effectivePageSize = pageSize === "All" ? Math.max(sortedCampaigns.length, 1) : pageSize;
  const paginatedCampaigns = sortedCampaigns.slice((page - 1) * effectivePageSize, page * effectivePageSize);
  const totalPages = Math.max(1, Math.ceil(sortedCampaigns.length / effectivePageSize));
  const columns: DataTableColumn[] = [
    { key: "name", label: "Campaign Name", sortable: true, sortDirection: sortKey === "name" ? sortDirection : null, onSort: () => handleSort("name") },
    { key: "templateName", label: "Template", sortable: true, sortDirection: sortKey === "templateName" ? sortDirection : null, onSort: () => handleSort("templateName") },
    { key: "audience", label: "Audience", sortable: true, sortDirection: sortKey === "audience" ? sortDirection : null, onSort: () => handleSort("audience") },
    { key: "recipients", label: "Recipients", sortable: true, sortDirection: sortKey === "recipients" ? sortDirection : null, onSort: () => handleSort("recipients") },
    { key: "status", label: "Status", sortable: true, sortDirection: sortKey === "status" ? sortDirection : null, onSort: () => handleSort("status") },
    { key: "date", label: "Date", sortable: true, sortDirection: sortKey === "date" ? sortDirection : null, onSort: () => handleSort("date") },
    { key: "delivery", label: "Delivery", sortable: true, sortDirection: sortKey === "delivery" ? sortDirection : null, onSort: () => handleSort("delivery") },
    { key: "cost", label: "Cost", sortable: true, sortDirection: sortKey === "cost" ? sortDirection : null, onSort: () => handleSort("cost") },
    { key: "actions", label: "Actions" }
  ];

  const campaignMessageLength = campaignForm.message.length;
  const campaignMessageSegments = countSmsSegments(campaignForm.message);
  const estimatedCost = (campaignMessageSegments * smsRatePerMessage).toFixed(2);
  const templateMessageLength = templateForm.message.length;
  const templateMessageSegments = countSmsSegments(templateForm.message);

  function handleSort(nextKey: SmsCampaignSortKey) {
    setPage(1);
    if (sortKey === nextKey) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }
    setSortKey(nextKey);
    setSortDirection("asc");
  }

  function handlePageSizeChange(value: string) {
    setPageSize(value === "All" ? "All" : Number(value) as Exclude<PageSizeOption, "All">);
    setPage(1);
  }

  function updateCampaignForm<K extends keyof SmsCampaignForm>(key: K, value: SmsCampaignForm[K]) {
    setCampaignForm((current) => ({ ...current, [key]: value }));
  }

  function updateTemplateForm<K extends keyof SmsTemplateForm>(key: K, value: SmsTemplateForm[K]) {
    setTemplateForm((current) => ({ ...current, [key]: value }));
  }

  function handleTemplateSelection(templateId: string) {
    const template = templates.find((entry) => entry.id === templateId);

    setCampaignForm((current) => ({
      ...current,
      templateId,
      message: template ? template.text : current.message
    }));
  }

  function createTemplate() {
    if (editingTemplateId) {
      setTemplates((current) =>
        current.map((template) =>
          template.id === editingTemplateId
            ? {
                ...template,
                name: templateForm.name || template.name,
                text: templateForm.message
              }
            : template
        )
      );
      setEditingTemplateId(null);
      setTemplateForm(templateDefaults);
      setGoodsTab("Templates");
      return;
    }

    const nextTemplate: SmsTemplate = {
      id: `sms-template-${Date.now()}`,
      name: templateForm.name || `Template ${templates.length + 1}`,
      text: templateForm.message
    };

    setTemplates((current) => [nextTemplate, ...current]);
    setTemplateForm(templateDefaults);
    setGoodsTab("Templates");
  }

  function editTemplate(template: SmsTemplate) {
    setEditingTemplateId(template.id);
    setTemplateForm({
      name: template.name,
      message: template.text
    });
    setGoodsTab("Create New");
  }

  function copyTemplate(template: SmsTemplate) {
    const duplicatedTemplate: SmsTemplate = {
      id: `sms-template-${Date.now()}`,
      name: `${template.name} (Copy)`,
      text: template.text
    };

    setTemplates((current) => [duplicatedTemplate, ...current]);
  }

  function deleteTemplate(templateId: string) {
    setTemplates((current) => current.filter((template) => template.id !== templateId));
    setCampaignForm((current) => (current.templateId === templateId ? { ...current, templateId: "" } : current));
    if (editingTemplateId === templateId) {
      setEditingTemplateId(null);
      setTemplateForm(templateDefaults);
    }
  }

  function saveCampaign(status: SmsCampaignStatus) {
    const currentUser = getCurrentUser();
    const now = new Date().toISOString();
    const nextCampaign: SmsCampaign = {
      id: `sms-campaign-${Date.now()}`,
      name: campaignForm.name || "Untitled SMS Campaign",
      templateName: selectedTemplate?.name || "-",
      audience: campaignForm.audience,
      recipients: campaignForm.audience === "Customers" ? 50 : 35,
      status,
      date:
        status === "Scheduled" && campaignForm.scheduleDate
          ? `${campaignForm.scheduleDate}${campaignForm.scheduleTime ? ` ${campaignForm.scheduleTime}` : ""}`
          : new Date().toISOString().slice(0, 10),
      delivery: status === "Sent" ? `${campaignForm.audience === "Customers" ? 50 : 35} successful` : "-",
      cost: status === "Sent" ? `${(countSmsSegments(campaignForm.message) * smsRatePerMessage).toFixed(2)} SEK` : "-",
      message: campaignForm.message,
      createdBy: currentUser?.name ?? "Admin",
      createdAt: now
    };

    setCampaigns((current) => [nextCampaign, ...current]);
    setCampaignForm(campaignDefaults);
    setCampaignModalOpen(false);
  }

  function copyCampaign(campaign: SmsCampaign) {
    const duplicatedCampaign: SmsCampaign = {
      ...campaign,
      id: `sms-campaign-${Date.now()}`,
      name: `${campaign.name} (Copy)`,
      status: "Draft",
      delivery: "-",
      cost: "-"
    };

    setCampaigns((current) => [duplicatedCampaign, ...current]);
  }

  function deleteCampaign(campaignId: string) {
    setCampaigns((current) => current.filter((campaign) => campaign.id !== campaignId));
  }

  const actions = (
    <>
      <Button variant="secondary" onClick={() => setGoodsModalOpen(true)}>
        <ReceiptText className="mr-2 h-4 w-4" />
        Goods
      </Button>
      <Button onClick={() => setCampaignModalOpen(true)}>
        <Plus className="mr-2 h-4 w-4" />
        New Campaign
      </Button>
    </>
  );

  return (
    <>
      <PageShell title="SMS Campaigns" actions={actions}>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {campaignStats.map((stat) => (
            <Card key={stat.label}>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-foreground">{stat.value}</p>
              <p className="mt-2 text-xs text-muted-foreground">{stat.meta}</p>
            </Card>
          ))}
        </div>

        <DataTable columns={columns}>
          {paginatedCampaigns.map((campaign) => (
            <TableRow key={campaign.id}>
              <TableCell className="font-medium">{campaign.name}</TableCell>
              <TableCell>{campaign.templateName}</TableCell>
              <TableCell>
                <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium", audienceTone(campaign.audience))}>
                  {campaign.audience}
                </span>
              </TableCell>
              <TableCell>{campaign.recipients}</TableCell>
              <TableCell>
                <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium", statusTone(campaign.status))}>
                  {campaign.status}
                </span>
              </TableCell>
              <TableCell>{campaign.date}</TableCell>
              <TableCell>{campaign.delivery}</TableCell>
              <TableCell>{campaign.cost}</TableCell>
              <TableCell>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    className="h-9 px-2"
                    title="View Campaign"
                    aria-label={`View ${campaign.name}`}
                    onClick={() => setSelectedCampaign(campaign)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    className="h-9 px-2"
                    title="Duplicate Campaign"
                    aria-label={`Duplicate ${campaign.name}`}
                    onClick={() => copyCampaign(campaign)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    className="h-9 px-2"
                    title="Delete Campaign"
                    aria-label={`Delete ${campaign.name}`}
                    onClick={() => setDeleteCampaignTarget(campaign)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </DataTable>
        <DataTableFooter
          totalItems={sortedCampaigns.length}
          page={page}
          totalPages={totalPages}
          pageSize={pageSize}
          onPageSizeChange={handlePageSizeChange}
          onPrevious={() => setPage((value) => value - 1)}
          onNext={() => setPage((value) => value + 1)}
        />
      </PageShell>

      <Modal open={goodsModalOpen} title="Goods" onClose={() => setGoodsModalOpen(false)}>
        <div className="space-y-6">
          <Tabs tabs={["Templates", "Create New"]} active={goodsTab} onChange={setGoodsTab} />

          {goodsTab === "Templates" ? (
            <div className="grid gap-4">
              {templates.map((template) => {
                const characterCount = template.text.length;
                const smsCount = countSmsSegments(template.text);

                return (
                  <Card key={template.id}>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-base font-semibold text-foreground">{template.name}</p>
                        <p className="mt-3 text-sm leading-6 text-muted-foreground">{template.text}</p>
                        <p className="mt-4 text-xs text-muted-foreground">
                          {characterCount} characters, {smsCount} SMS
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" className="h-9 px-2" title="Edit Template" onClick={() => editTemplate(template)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" className="h-9 px-2" title="Copy Template" onClick={() => copyTemplate(template)}>
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" className="h-9 px-2" title="Delete Template" onClick={() => setDeleteTemplateTarget(template)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="space-y-6">
              <Input value={templateForm.name} onChange={(event) => updateTemplateForm("name", event.target.value)} placeholder="Template Name" />
              <textarea
                value={templateForm.message}
                onChange={(event) => updateTemplateForm("message", event.target.value)}
                placeholder="Write your SMS template here..."
                className="min-h-[180px] w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-slate-300 focus:ring-2 focus:ring-slate-200 dark:focus:border-slate-600 dark:focus:ring-slate-800"
              />
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
                <span>Character count: {templateMessageLength}</span>
                <span>SMS count: {templateMessageSegments}</span>
              </div>
              <div className="flex justify-end">
                <Button onClick={createTemplate}>
                  <Plus className="mr-2 h-4 w-4" />
                  {editingTemplateId ? "Update Template" : "Create Template"}
                </Button>
              </div>
            </div>
          )}
        </div>
      </Modal>

      <Modal open={campaignModalOpen} title="New SMS Campaign" onClose={() => setCampaignModalOpen(false)}>
        <div className="space-y-6">
          <Input value={campaignForm.name} onChange={(event) => updateCampaignForm("name", event.target.value)} placeholder="Campaign Name" />

          <Select value={campaignForm.templateId} onChange={(event) => handleTemplateSelection(event.target.value)}>
            <option value="">Select Template (Optional)</option>
            {templates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name}
              </option>
            ))}
          </Select>

          <textarea
            value={campaignForm.message}
            onChange={(event) => updateCampaignForm("message", event.target.value)}
            placeholder="Write your SMS message here..."
            className="min-h-[180px] w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-slate-300 focus:ring-2 focus:ring-slate-200 dark:focus:border-slate-600 dark:focus:ring-slate-800"
          />

          <div className="grid gap-4 md:grid-cols-2">
            <Select value={campaignForm.audience} onChange={(event) => updateCampaignForm("audience", event.target.value as SmsAudience)}>
              <option value="Customers">Customers</option>
              <option value="Leads">Leads</option>
            </Select>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input type="date" value={campaignForm.scheduleDate} onChange={(event) => updateCampaignForm("scheduleDate", event.target.value)} />
              <Input type="time" value={campaignForm.scheduleTime} onChange={(event) => updateCampaignForm("scheduleTime", event.target.value)} />
            </div>
          </div>

          <Card className="p-4">
            <CardHeader title="Message Metrics" meta="Review SMS usage and estimated sending cost before saving." />
            <div className="grid gap-3 text-sm text-muted-foreground md:grid-cols-3">
              <div className="rounded-2xl border border-border bg-muted/30 px-4 py-3">Character count: {campaignMessageLength}</div>
              <div className="rounded-2xl border border-border bg-muted/30 px-4 py-3">SMS count: {campaignMessageSegments}</div>
              <div className="rounded-2xl border border-border bg-muted/30 px-4 py-3">Estimated cost: {estimatedCost} SEK</div>
            </div>
          </Card>

          <div className="flex flex-col justify-end gap-3 sm:flex-row">
            <Button variant="secondary" onClick={() => setCampaignModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="secondary" onClick={() => saveCampaign("Draft")}>
              Save as Draft
            </Button>
            <Button onClick={() => saveCampaign(campaignForm.scheduleDate ? "Scheduled" : "Sent")}>
              <MessageSquareText className="mr-2 h-4 w-4" />
              Send Now
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={Boolean(selectedCampaign)} title="Campaign Details" onClose={() => setSelectedCampaign(null)}>
        {selectedCampaign ? (
          <div className="space-y-5">
            <Card className="p-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Campaign Name</p>
                  <p className="mt-2 text-sm font-semibold text-foreground">{selectedCampaign.name}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Template</p>
                  <p className="mt-2 text-sm text-foreground">{selectedCampaign.templateName}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Audience</p>
                  <p className="mt-2 text-sm text-foreground">{selectedCampaign.audience}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Recipients</p>
                  <p className="mt-2 text-sm text-foreground">{selectedCampaign.recipients}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Status</p>
                  <p className="mt-2 text-sm text-foreground">{selectedCampaign.status}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Date</p>
                  <p className="mt-2 text-sm text-foreground">{selectedCampaign.date}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Created By</p>
                  <p className="mt-2 text-sm text-foreground">{selectedCampaign.createdBy ?? "Admin"}</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <CardHeader title="Message" meta={`${selectedCampaign.message.length} characters, ${countSmsSegments(selectedCampaign.message)} SMS`} />
              <div className="whitespace-pre-wrap rounded-2xl border border-border bg-muted/30 p-4 text-sm leading-6 text-foreground">
                {selectedCampaign.message}
              </div>
            </Card>
          </div>
        ) : null}
      </Modal>

      <Modal open={Boolean(deleteCampaignTarget)} title="Delete Campaign" onClose={() => setDeleteCampaignTarget(null)}>
        {deleteCampaignTarget ? (
          <div className="space-y-6">
            <p className="text-sm text-muted-foreground">Are you sure you want to delete this SMS campaign?</p>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setDeleteCampaignTarget(null)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  deleteCampaign(deleteCampaignTarget.id);
                  setDeleteCampaignTarget(null);
                }}
              >
                Delete
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal open={Boolean(deleteTemplateTarget)} title="Delete Template" onClose={() => setDeleteTemplateTarget(null)}>
        {deleteTemplateTarget ? (
          <div className="space-y-6">
            <p className="text-sm text-muted-foreground">Are you sure you want to delete this SMS template?</p>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setDeleteTemplateTarget(null)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  deleteTemplate(deleteTemplateTarget.id);
                  setDeleteTemplateTarget(null);
                }}
              >
                Delete
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
