import { companies, leadStages as seedLeadStages, leads as seedLeads } from "@/data/mock-data";
import { LeadPipelineStage } from "@/types";

let stageRecords = [...seedLeadStages];
let leadRecords = [...seedLeads];

function sortStages(stages: LeadPipelineStage[]) {
  return [...stages].sort((left, right) => left.order - right.order || left.name.localeCompare(right.name));
}

function getCompanyName(companyId: string) {
  return companies.find((company) => company.id === companyId)?.name ?? "";
}

export const leadStagesService = {
  list(companyId?: string) {
    return sortStages(companyId ? stageRecords.filter((stage) => stage.companyId === companyId) : stageRecords);
  },
  create(stage: LeadPipelineStage) {
    stageRecords = sortStages([...stageRecords, stage]);
    return stage;
  },
  update(stageId: string, updates: Partial<LeadPipelineStage>) {
    const currentStage = stageRecords.find((stage) => stage.id === stageId);

    if (!currentStage) {
      return null;
    }

    const nextStage = { ...currentStage, ...updates };
    stageRecords = sortStages(stageRecords.map((stage) => (stage.id === stageId ? nextStage : stage)));

    if (updates.name && updates.name !== currentStage.name) {
      const companyName = getCompanyName(currentStage.companyId);
      leadRecords = leadRecords.map((lead) =>
        lead.company === companyName && lead.stage === currentStage.name ? { ...lead, stage: updates.name ?? currentStage.name } : lead
      );
    }

    return nextStage;
  },
  remove(stageId: string) {
    const stage = stageRecords.find((item) => item.id === stageId);

    if (!stage) {
      return { ok: false as const, reason: "Stage not found" };
    }

    const companyName = getCompanyName(stage.companyId);
    const hasActiveLeads = leadRecords.some((lead) => lead.company === companyName && lead.stage === stage.name);

    if (hasActiveLeads) {
      return { ok: false as const, reason: "Cannot delete stage with active leads" };
    }

    stageRecords = stageRecords.filter((item) => item.id !== stageId);
    const remainingStageIds = sortStages(stageRecords.filter((item) => item.companyId === stage.companyId)).map((item) => item.id);
    this.reorder(stage.companyId, remainingStageIds);

    return { ok: true as const };
  },
  reorder(companyId: string, orderedStageIds: string[]) {
    const orderMap = new Map(orderedStageIds.map((id, index) => [id, index + 1]));

    stageRecords = sortStages(
      stageRecords.map((stage) =>
        stage.companyId === companyId && orderMap.has(stage.id) ? { ...stage, order: orderMap.get(stage.id) ?? stage.order } : stage
      )
    );

    return this.list(companyId);
  }
};
