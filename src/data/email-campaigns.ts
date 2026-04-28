export type Company = "Implema BI AB" | "Spearhead Consulting AB" | "FocalPay Sweden AB" | "Core Change AB";
export type Audience = "Leads" | "Customers";
export type CampaignStatus = "Active" | "Draft" | "Scheduled";

export type Campaign = {
  id: string;
  name: string;
  company: Company;
  audience: Audience;
  recipients: number;
  openRate: string;
  clickRate: string;
  status: CampaignStatus;
  date: string;
  subject: string;
  previewText: string;
  content: string;
  scheduleMode: "Send Now" | "Schedule";
  scheduledAt: string;
  createdBy?: string;
  createdAt?: string;
};

export type CampaignForm = {
  name: string;
  company: Company;
  audience: Audience;
  subject: string;
  previewText: string;
  content: string;
  scheduleMode: "Send Now" | "Schedule";
  scheduledAt: string;
};

export const campaignDefaults: CampaignForm = {
  name: "",
  company: "Implema BI AB",
  audience: "Customers",
  subject: "",
  previewText: "",
  content: "",
  scheduleMode: "Send Now",
  scheduledAt: ""
};

export const seedCampaigns: Campaign[] = [
  {
    id: "campaign-1",
    name: "Welcome to POSSUM",
    company: "Implema BI AB",
    audience: "Customers",
    recipients: 1200,
    openRate: "45%",
    clickRate: "20%",
    status: "Active",
    date: "2026-04-13T10:00:00.000Z",
    subject: "Welcome to POSSUM",
    previewText: "See how POSSUM can help your team move faster.",
    content: "Hi there,\n\nWelcome to POSSUM. We are excited to help you get started.",
    scheduleMode: "Send Now",
    scheduledAt: ""
  },
  {
    id: "campaign-2",
    name: "Checkeasy Onboarding",
    company: "Spearhead Consulting AB",
    audience: "Leads",
    recipients: 840,
    openRate: "37%",
    clickRate: "14%",
    status: "Scheduled",
    date: "2026-04-18T08:30:00.000Z",
    subject: "Get started with Checkeasy",
    previewText: "Your onboarding checklist is ready.",
    content: "Hi,\n\nThanks for choosing Checkeasy. Here is what happens next in your onboarding.",
    scheduleMode: "Schedule",
    scheduledAt: "2026-04-18T08:30"
  },
  {
    id: "campaign-3",
    name: "MOFR Feature Update",
    company: "FocalPay Sweden AB",
    audience: "Customers",
    recipients: 430,
    openRate: "29%",
    clickRate: "11%",
    status: "Draft",
    date: "2026-04-09T12:15:00.000Z",
    subject: "What is new in MOFR",
    previewText: "Explore the latest CRM improvements.",
    content: "Hello,\n\nWe have shipped a fresh set of updates for MOFR customers.",
    scheduleMode: "Send Now",
    scheduledAt: ""
  }
];
