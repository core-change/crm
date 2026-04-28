import { Campaign, CampaignForm, seedCampaigns } from "@/data/email-campaigns";

let campaignsStore: Campaign[] = [...seedCampaigns];

function cloneCampaign(campaign: Campaign) {
  return JSON.parse(JSON.stringify(campaign)) as Campaign;
}

function toCampaignPayload(form: CampaignForm, previous?: Campaign, currentUserName?: string): Campaign {
  return {
    id: previous?.id ?? `campaign-${Date.now()}`,
    name: form.name,
    company: form.company,
    audience: form.audience,
    recipients: previous?.recipients ?? 0,
    openRate: previous?.openRate ?? "0%",
    clickRate: previous?.clickRate ?? "0%",
    status: previous?.status ?? "Draft",
    date: previous?.date ?? new Date().toISOString(),
    subject: form.subject,
    previewText: form.previewText,
    content: form.content,
    scheduleMode: form.scheduleMode,
    scheduledAt: form.scheduledAt,
    createdBy: previous?.createdBy ?? currentUserName ?? "Admin",
    createdAt: previous?.createdAt ?? new Date().toISOString()
  };
}

export const emailCampaignsService = {
  list() {
    return campaignsStore.map(cloneCampaign);
  },
  getById(id: string) {
    const campaign = campaignsStore.find((entry) => entry.id === id);
    return campaign ? cloneCampaign(campaign) : null;
  },
  create(form: CampaignForm, currentUserName?: string) {
    const campaign = toCampaignPayload(form, undefined, currentUserName);
    campaignsStore = [campaign, ...campaignsStore];
    return cloneCampaign(campaign);
  },
  update(id: string, form: CampaignForm, currentUserName?: string) {
    const current = campaignsStore.find((entry) => entry.id === id);
    if (!current) {
      return null;
    }

    const updatedCampaign = {
      ...toCampaignPayload(form, current, currentUserName),
      status: form.scheduleMode === "Schedule" ? "Scheduled" : current.status
    };

    campaignsStore = campaignsStore.map((entry) => (entry.id === id ? updatedCampaign : entry));
    return cloneCampaign(updatedCampaign);
  },
  duplicate(id: string, currentUserName?: string) {
    const current = campaignsStore.find((entry) => entry.id === id);
    if (!current) {
      return null;
    }

    const duplicatedCampaign: Campaign = {
      ...cloneCampaign(current),
      id: `campaign-${Date.now()}`,
      name: `${current.name} (Copy)`,
      status: "Draft",
      recipients: 0,
      openRate: "0%",
      clickRate: "0%",
      date: new Date().toISOString(),
      createdBy: currentUserName ?? "Admin",
      createdAt: new Date().toISOString()
    };

    campaignsStore = [duplicatedCampaign, ...campaignsStore];
    return cloneCampaign(duplicatedCampaign);
  },
  remove(id: string) {
    const current = campaignsStore.find((entry) => entry.id === id);
    if (!current) {
      return null;
    }

    campaignsStore = campaignsStore.filter((entry) => entry.id !== id);
    return cloneCampaign(current);
  }
};
