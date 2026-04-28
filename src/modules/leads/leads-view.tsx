"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRightLeft,
  ChevronDown,
  ChevronUp,
  CircleDollarSign,
  GripVertical,
  Plus,
  Trash2,
  TrendingUp,
  UserRound,
  X
} from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Select } from "@/components/ui/select";
import { DataTable, DataTableFooter, TableCell, TableRow, type DataTableColumn, type PageSizeOption } from "@/components/ui/table";
import { Tabs } from "@/components/ui/tabs";
import { getCurrentUser } from "@/lib/auth";
import { formatCurrency, formatDate } from "@/lib/utils";
import { companiesService } from "@/services/companies-service";
import { customersService } from "@/services/customers-service";
import { leadsService } from "@/services/leads-service";
import { useAppStore } from "@/store/app-store";
import { Customer, Lead, LeadPipelineStage, LeadSource, Task, TaskStatus } from "@/types";

const sources: LeadSource[] = ["Website", "Referral", "Cold Call", "Other"];
const industryOptions = [
  "Food",
  "Retail",
  "Hospitality",
  "Healthcare",
  "Education",
  "Real Estate",
  "Manufacturing",
  "Technology",
  "Finance",
  "Logistics",
  "Automotive",
  "E-commerce"
];

type LeadForm = {
  companyName: string;
  contact: string;
  email: string;
  phone: string;
  industry: string;
  source: LeadSource;
  value: number;
  company: string;
  notes: string;
  stage: string;
};

type LeadTaskForm = {
  title: string;
  description: string;
  status: TaskStatus;
  assignedTo: string;
  dueDate: string;
};

const taskStatusOptions: TaskStatus[] = ["Not Started", "In Progress", "Done"];
type LeadSortKey = "companyName" | "contact" | "stage" | "value" | "source";

function buildLeadForm(lead: Lead): LeadForm {
  return {
    companyName: lead.companyName,
    contact: lead.contact,
    email: lead.email,
    phone: lead.phone,
    industry: lead.industry,
    source: lead.source,
    value: lead.value,
    company: lead.company,
    notes: lead.notes,
    stage: lead.stage
  };
}

function buildInitialForm(companyName: string, stageName: string): LeadForm {
  return {
    companyName: "",
    contact: "",
    email: "",
    phone: "",
    industry: "Food",
    source: "Website",
    value: 0,
    company: companyName,
    notes: "",
    stage: stageName
  };
}

function sortStages(stages: LeadPipelineStage[]) {
  return [...stages].sort((left, right) => left.order - right.order || left.name.localeCompare(right.name));
}

export function LeadsView() {
  const selectedCompany = useAppStore((state) => state.selectedCompany);
  const globalSearch = useAppStore((state) => state.globalSearch);
  const workspaceSettings = useAppStore((state) => state.workspaceSettings);
  const companies = useAppStore((state) => state.companies);
  const leadStages = useAppStore((state) => state.leadStages);
  const customers = useAppStore((state) => state.customers);
  const leads = useAppStore((state) => state.leads);
  const tasks = useAppStore((state) => state.tasks);
  const users = useAppStore((state) => state.users);
  const setCompanies = useAppStore((state) => state.setCompanies);
  const setCustomers = useAppStore((state) => state.setCustomers);
  const setLeads = useAppStore((state) => state.setLeads);
  const setLeadStages = useAppStore((state) => state.setLeadStages);
  const createLead = useAppStore((state) => state.createLead);
  const createCustomer = useAppStore((state) => state.createCustomer);
  const createTask = useAppStore((state) => state.createTask);
  const createLeadStage = useAppStore((state) => state.createLeadStage);
  const deleteLead = useAppStore((state) => state.deleteLead);
  const deleteTask = useAppStore((state) => state.deleteTask);
  const deleteLeadStage = useAppStore((state) => state.deleteLeadStage);
  const reorderLeadStages = useAppStore((state) => state.reorderLeadStages);
  const updateLead = useAppStore((state) => state.updateLead);
  const updateLeadStage = useAppStore((state) => state.updateLeadStage);
  const updateTask = useAppStore((state) => state.updateTask);
  const [viewMode, setViewMode] = useState("Pipeline View");
  const [companyFilter, setCompanyFilter] = useState("All");
  const [stageFilter, setStageFilter] = useState("All");
  const [sourceFilter, setSourceFilter] = useState("All");
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);
  const [dropStageId, setDropStageId] = useState<string | null>(null);
  const [editingStageId, setEditingStageId] = useState<string | null>(null);
  const [editingStageName, setEditingStageName] = useState("");
  const [stageNotice, setStageNotice] = useState<string | null>(null);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [taskError, setTaskError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingLead, setIsSavingLead] = useState(false);
  const [isDeletingLead, setIsDeletingLead] = useState(false);
  const [deleteModalLead, setDeleteModalLead] = useState<Lead | null>(null);
  const renameInputRef = useRef<HTMLInputElement | null>(null);
  const companyByName = useMemo(() => new Map(companies.map((company) => [company.name, company])), [companies]);
  const [form, setForm] = useState<LeadForm>(() => buildInitialForm("", "New Stage"));
  const [taskForm, setTaskForm] = useState<LeadTaskForm>({
    title: "",
    description: "",
    status: "Not Started",
    assignedTo: "Admin",
    dueDate: ""
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [listPage, setListPage] = useState(1);
  const [listPageSize, setListPageSize] = useState<PageSizeOption>(25);
  const [listSortKey, setListSortKey] = useState<LeadSortKey>("value");
  const [listSortDirection, setListSortDirection] = useState<"asc" | "desc">("desc");

  const filteredLeads = useMemo(() => {
    const search = globalSearch.trim().toLowerCase();

    return leads.filter((lead) => {
      const matchesSelectedCompany = selectedCompany === "ALL" || lead.company === selectedCompany;
      const matchesCompanyFilter = companyFilter === "All" || lead.company === companyFilter;
      const matchesStage = stageFilter === "All" || lead.stage === stageFilter;
      const matchesSource = sourceFilter === "All" || lead.source === sourceFilter;
      const matchesSearch =
        !search ||
        `${lead.companyName} ${lead.contact} ${lead.email} ${lead.phone} ${lead.industry}`.toLowerCase().includes(search);

      return matchesSelectedCompany && matchesCompanyFilter && matchesStage && matchesSource && matchesSearch;
    });
  }, [companyFilter, globalSearch, leads, selectedCompany, sourceFilter, stageFilter]);
  const scopedCompanyName = useMemo(() => {
    if (companyFilter !== "All") {
      return companyFilter;
    }

    if (selectedCompany !== "ALL") {
      return selectedCompany;
    }

    return filteredLeads[0]?.company ?? companies[0]?.name ?? "";
  }, [companies, companyFilter, filteredLeads, selectedCompany]);
  const scopedCompany = scopedCompanyName ? companyByName.get(scopedCompanyName) ?? null : null;
  const pipelineStages = useMemo(
    () => sortStages(leadStages.filter((stage) => stage.companyId === scopedCompany?.id)),
    [leadStages, scopedCompany?.id]
  );
  const stageFilterOptions = useMemo(() => {
    if (companyFilter !== "All" || selectedCompany !== "ALL") {
      return pipelineStages.map((stage) => stage.name);
    }

    return Array.from(new Set(sortStages(leadStages).map((stage) => stage.name)));
  }, [companyFilter, leadStages, pipelineStages, selectedCompany]);
  const defaultStageName = pipelineStages[0]?.name ?? "New Stage";

  const selectedLead = useMemo(
    () => filteredLeads.find((lead) => lead.id === selectedLeadId) ?? leads.find((lead) => lead.id === selectedLeadId) ?? null,
    [filteredLeads, leads, selectedLeadId]
  );
  const selectedLeadTasks = useMemo(
    () => tasks.filter((task) => task.relatedToType === "Lead" && task.relatedToId === selectedLeadId),
    [selectedLeadId, tasks]
  );
  const pipelineLeads = useMemo(
    () => filteredLeads.filter((lead) => lead.company === scopedCompanyName),
    [filteredLeads, scopedCompanyName]
  );
  const sortedListLeads = useMemo(() => {
    const direction = listSortDirection === "asc" ? 1 : -1;
    return [...filteredLeads].sort((left, right) => {
      const leftValue = left[listSortKey];
      const rightValue = right[listSortKey];
      if (typeof leftValue === "number" && typeof rightValue === "number") {
        return (leftValue - rightValue) * direction;
      }
      return String(leftValue).localeCompare(String(rightValue), undefined, { sensitivity: "base" }) * direction;
    });
  }, [filteredLeads, listSortDirection, listSortKey]);
  const listEffectivePageSize = listPageSize === "All" ? Math.max(sortedListLeads.length, 1) : listPageSize;
  const paginatedListLeads = sortedListLeads.slice((listPage - 1) * listEffectivePageSize, listPage * listEffectivePageSize);
  const listTotalPages = Math.max(1, Math.ceil(sortedListLeads.length / listEffectivePageSize));
  const listColumns: DataTableColumn[] = [
    { key: "companyName", label: "Company Name", sortable: true, sortDirection: listSortKey === "companyName" ? listSortDirection : null, onSort: () => handleListSort("companyName") },
    { key: "contact", label: "Contact", sortable: true, sortDirection: listSortKey === "contact" ? listSortDirection : null, onSort: () => handleListSort("contact") },
    { key: "stage", label: "Stage", sortable: true, sortDirection: listSortKey === "stage" ? listSortDirection : null, onSort: () => handleListSort("stage") },
    { key: "value", label: "Value", sortable: true, sortDirection: listSortKey === "value" ? listSortDirection : null, onSort: () => handleListSort("value") },
    { key: "source", label: "Source", sortable: true, sortDirection: listSortKey === "source" ? listSortDirection : null, onSort: () => handleListSort("source") }
  ];
  const formStages = useMemo(() => {
    const company = companyByName.get(form.company);
    return company ? sortStages(leadStages.filter((stage) => stage.companyId === company.id)) : [];
  }, [companyByName, form.company, leadStages]);
  const canManageStages = Boolean(scopedCompany);
  const showPipelineScopeHint = companyFilter === "All" && selectedCompany === "ALL" && Boolean(scopedCompanyName);

  useEffect(() => {
    void loadLeadWorkspace();
  }, []);

  useEffect(() => {
    if (stageFilter !== "All" && !stageFilterOptions.includes(stageFilter)) {
      setStageFilter("All");
    }
  }, [stageFilter, stageFilterOptions]);

  async function loadLeadWorkspace() {
    setIsLoading(true);
    setPageError(null);

    try {
      const [companyResponse, customerResponse, leadResponse, leadStageResponse] = await Promise.all([
        companiesService.getCompanies(),
        customersService.getCustomers(),
        leadsService.getLeads(),
        leadsService.getLeadStages()
      ]);

      setCompanies(companyResponse);
      setCustomers(customerResponse);
      setLeads(leadResponse);
      setLeadStages(leadStageResponse);
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to load leads.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (!createOpen && !selectedLead) {
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeDrawer();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [createOpen, selectedLead]);

  useEffect(() => {
    setListPage((current) => Math.min(current, listTotalPages));
  }, [listTotalPages]);

  useEffect(() => {
    if (!selectedLead || createOpen) {
      return;
    }

    setForm(buildLeadForm(selectedLead));
    setErrors({});
  }, [createOpen, selectedLead]);

  useEffect(() => {
    if (!createOpen || selectedLead) {
      return;
    }

    setForm((current) => {
      const nextCompany = current.company || scopedCompanyName;
      const company = companyByName.get(nextCompany) ?? scopedCompany;
      const nextStages = company ? sortStages(leadStages.filter((stage) => stage.companyId === company.id)) : [];
      const nextStage = nextStages.some((stage) => stage.name === current.stage) ? current.stage : nextStages[0]?.name ?? "New Stage";

      if (current.company === nextCompany && current.stage === nextStage) {
        return current;
      }

      return { ...current, company: nextCompany, stage: nextStage };
    });
  }, [companyByName, createOpen, leadStages, scopedCompany, scopedCompanyName, selectedLead]);

  useEffect(() => {
    if (!editingStageId || !renameInputRef.current) {
      return;
    }

    renameInputRef.current.focus();
    renameInputRef.current.select();
  }, [editingStageId]);

  function closeDrawer() {
    setCreateOpen(false);
    setSelectedLeadId(null);
    setForm(buildInitialForm(scopedCompanyName, defaultStageName));
    setTaskForm({
      title: "",
      description: "",
      status: "Not Started",
      assignedTo: getCurrentUser()?.name ?? "Admin",
      dueDate: ""
    });
    setTaskModalOpen(false);
    setEditingTaskId(null);
    setTaskError(null);
    setErrors({});
  }

  function validate(nextForm: LeadForm) {
    const nextErrors: Record<string, string> = {};
    if (!nextForm.companyName.trim()) {
      nextErrors.companyName = "Company name is required.";
    }
    if (!nextForm.company.trim()) {
      nextErrors.company = "Company is required.";
    }
    if (!nextForm.stage.trim()) {
      nextErrors.stage = "Stage is required.";
    }
    return nextErrors;
  }

  function updateForm<K extends keyof LeadForm>(key: K, value: LeadForm[K]) {
    let nextForm = { ...form, [key]: value };

    if (key === "company") {
      const company = companyByName.get(String(value));
      const nextStages = company ? sortStages(leadStages.filter((stage) => stage.companyId === company.id)) : [];
      nextForm = {
        ...nextForm,
        stage: nextStages.some((stage) => stage.name === nextForm.stage) ? nextForm.stage : nextStages[0]?.name ?? ""
      };
    }

    setForm(nextForm);
    setErrors(validate(nextForm));
  }

  function appendActivity(lead: Lead, action: string) {
    const currentUser = getCurrentUser();
    return [
      {
        id: `${lead.id}-${Date.now()}`,
        action,
        createdAt: new Date().toISOString(),
        createdBy: currentUser?.name ?? "Admin"
      },
      ...lead.activity
    ];
  }

  function openCreateTaskModal() {
    setEditingTaskId(null);
    setTaskForm({
      title: "",
      description: "",
      status: "Not Started",
      assignedTo: getCurrentUser()?.name ?? "Admin",
      dueDate: ""
    });
    setTaskError(null);
    setTaskModalOpen(true);
  }

  function openEditTaskModal(task: Task) {
    setEditingTaskId(task.id);
    setTaskForm({
      title: task.title,
      description: task.description ?? "",
      status: task.status,
      assignedTo: task.assignedTo,
      dueDate: task.dueDate ?? ""
    });
    setTaskError(null);
    setTaskModalOpen(true);
  }

  function updateLeadTaskForm<K extends keyof LeadTaskForm>(key: K, value: LeadTaskForm[K]) {
    setTaskForm((current) => ({ ...current, [key]: value }));
  }

  function saveLeadTask() {
    if (!selectedLead || !taskForm.title.trim()) {
      setTaskError("Task title is required.");
      return;
    }

    const currentUser = getCurrentUser();
    const now = new Date().toISOString();

    if (editingTaskId) {
      updateTask(editingTaskId, {
        title: taskForm.title.trim(),
        description: taskForm.description.trim(),
        status: taskForm.status,
        assignedTo: taskForm.assignedTo,
        dueDate: taskForm.dueDate || undefined
      });
      setTaskModalOpen(false);
      setEditingTaskId(null);
      setTaskError(null);
      return;
    }

    createTask({
      id: `tsk-${Date.now()}`,
      company: selectedLead.company,
      title: taskForm.title.trim(),
      description: taskForm.description.trim(),
      relatedToType: "Lead",
      relatedToId: selectedLead.id,
      assignedTo: taskForm.assignedTo,
      status: taskForm.status,
      dueDate: taskForm.dueDate || undefined,
      createdBy: currentUser?.name ?? "Admin",
      createdAt: now
    });

    updateLead(selectedLead.id, {
      activity: appendActivity(selectedLead, `[Task] ${taskForm.title.trim()} created`)
    });

    setTaskModalOpen(false);
    setEditingTaskId(null);
    setTaskError(null);
  }

  function updateLeadTaskStatus(task: Task, status: TaskStatus) {
    updateTask(task.id, { status });
    if (selectedLead && status === "Done" && task.status !== "Done") {
      updateLead(selectedLead.id, {
        activity: appendActivity(selectedLead, `[Task] ${task.title} completed`)
      });
    }
  }

  function removeLeadTask(taskId: string) {
    deleteTask(taskId);
  }

  async function moveLeadStage(leadId: string, stage: string) {
    const lead = leads.find((item) => item.id === leadId);
    if (!lead || lead.stage === stage) {
      setDropStageId(null);
      return;
    }

    try {
      const updatedLead = await leadsService.updateLead(leadId, {
        companyName: lead.companyName,
        contact: lead.contact,
        email: lead.email,
        phone: lead.phone,
        industry: lead.industry,
        source: lead.source,
        stage,
        value: lead.value,
        company: lead.company,
        notes: lead.notes,
        createdBy: lead.createdBy ?? getCurrentUser()?.name ?? "Admin"
      });

      updateLead(leadId, updatedLead);
      if (selectedLeadId === leadId) {
        setForm(buildLeadForm(updatedLead));
      }
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to move lead.");
    } finally {
      setDropStageId(null);
    }
  }

  function getCompanyStagesByName(companyName: string) {
    const company = companyByName.get(companyName);
    return company ? sortStages(leadStages.filter((stage) => stage.companyId === company.id)) : [];
  }

  function getPreferredStage(companyName: string, preferredName: string) {
    const companyStages = getCompanyStagesByName(companyName);
    return companyStages.find((stage) => stage.name === preferredName)?.name ?? companyStages[companyStages.length - 1]?.name ?? preferredName;
  }

  function beginStageRename(stage: LeadPipelineStage) {
    setEditingStageId(stage.id);
    setEditingStageName(stage.name);
    setStageNotice(null);
  }

  async function commitStageRename(stage: LeadPipelineStage) {
    const trimmedName = editingStageName.trim();
    const duplicateName = pipelineStages.some(
      (item) => item.id !== stage.id && item.name.toLowerCase() === trimmedName.toLowerCase()
    );

    if (!trimmedName) {
      setStageNotice("Stage name is required");
      return;
    }

    if (duplicateName) {
      setStageNotice("Stage name must be unique");
      return;
    }

    if (trimmedName === stage.name) {
      setEditingStageId(null);
      setEditingStageName("");
      return;
    }

    try {
      const updatedStage = await leadsService.updateLeadStage(stage.id, { name: trimmedName });
      updateLeadStage(stage.id, updatedStage);
      setLeads(
        leads.map((lead) =>
          lead.stageId === stage.id || (lead.company === scopedCompanyName && lead.stage === stage.name)
            ? { ...lead, stage: updatedStage.name, stageId: updatedStage.id }
            : lead
        )
      );
      setForm((current) => (current.company === scopedCompanyName && current.stage === stage.name ? { ...current, stage: trimmedName } : current));
      setEditingStageId(null);
      setEditingStageName("");
      setStageNotice(null);
    } catch (error) {
      setStageNotice(error instanceof Error ? error.message : "Unable to rename stage.");
    }
  }

  async function handleAddStage() {
    if (!scopedCompany) {
      return;
    }

    try {
      const createdStage = await leadsService.createLeadStage({
        company: scopedCompany.name,
        name: "New Stage",
        order: (pipelineStages[pipelineStages.length - 1]?.order ?? 0) + 1
      });

      createLeadStage(createdStage);
      setStageNotice(null);
      beginStageRename(createdStage);
    } catch (error) {
      setStageNotice(error instanceof Error ? error.message : "Unable to create stage.");
    }
  }

  function handleListSort(nextKey: LeadSortKey) {
    setListPage(1);
    if (listSortKey === nextKey) {
      setListSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }
    setListSortKey(nextKey);
    setListSortDirection("asc");
  }

  function handleListPageSizeChange(value: string) {
    setListPageSize(value === "All" ? "All" : Number(value) as Exclude<PageSizeOption, "All">);
    setListPage(1);
  }

  async function confirmDeleteLead() {
    if (!deleteModalLead) {
      return;
    }

    setIsDeletingLead(true);
    setPageError(null);

    try {
      await leadsService.deleteLead(deleteModalLead.id);
      deleteLead(deleteModalLead.id);
      setDeleteModalLead(null);
      if (selectedLeadId === deleteModalLead.id) {
        closeDrawer();
      }
      setFeedback("Lead deleted successfully");
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to delete lead.");
    } finally {
      setIsDeletingLead(false);
    }
  }

  async function handleDeleteStage(stage: LeadPipelineStage) {
    const activeLeadCount = leads.filter((lead) => lead.company === scopedCompanyName && lead.stage === stage.name).length;

    if (activeLeadCount > 0) {
      setStageNotice("Cannot delete stage with active leads");
      return;
    }

    try {
      await leadsService.deleteLeadStage(stage.id);
      const remainingStageIds = pipelineStages.filter((item) => item.id !== stage.id).map((item) => item.id);
      deleteLeadStage(stage.id);

      if (remainingStageIds.length > 0) {
        const reordered = await leadsService.reorderLeadStages(scopedCompanyName, remainingStageIds);
        setLeadStages([
          ...leadStages.filter((item) => item.companyId !== stage.companyId || item.id === stage.id),
          ...reordered
        ].filter((item) => item.id !== stage.id));
      }

      setEditingStageId((current) => (current === stage.id ? null : current));
      setStageNotice(null);
    } catch (error) {
      setStageNotice(error instanceof Error ? error.message : "Unable to delete stage.");
    }
  }

  async function moveStage(stageId: string, direction: "up" | "down") {
    if (!scopedCompany) {
      return;
    }

    const currentIndex = pipelineStages.findIndex((stage) => stage.id === stageId);
    const nextIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;

    if (currentIndex < 0 || nextIndex < 0 || nextIndex >= pipelineStages.length) {
      return;
    }

    const reorderedStages = [...pipelineStages];
    const [movedStage] = reorderedStages.splice(currentIndex, 1);
    reorderedStages.splice(nextIndex, 0, movedStage);

    try {
      const reordered = await leadsService.reorderLeadStages(scopedCompany.name, reorderedStages.map((stage) => stage.id));
      setLeadStages([
        ...leadStages.filter((item) => item.companyId !== scopedCompany.id),
        ...reordered
      ]);
    } catch (error) {
      setStageNotice(error instanceof Error ? error.message : "Unable to reorder stages.");
    }
  }

  async function handleCreateLead() {
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSavingLead(true);
    setPageError(null);

    try {
      const currentUser = getCurrentUser();
      const createdLead = await leadsService.createLead({
        companyName: form.companyName.trim(),
        contact: form.contact.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        industry: form.industry.trim() || "General",
        source: form.source,
        stage: form.stage,
        value: form.value,
        company: form.company,
        notes: form.notes.trim(),
        createdBy: currentUser?.name ?? "Admin"
      });

      createLead(createdLead);
      setFeedback("Lead created successfully");
      setCreateOpen(false);
      setSelectedLeadId(createdLead.id);
      setForm(buildInitialForm(scopedCompanyName, defaultStageName));
      setErrors({});
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to create lead.");
    } finally {
      setIsSavingLead(false);
    }
  }

  async function handleSaveLead() {
    if (!selectedLead) {
      return;
    }

    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSavingLead(true);
    setPageError(null);

    try {
      const updatedLead = await leadsService.updateLead(selectedLead.id, {
        companyName: form.companyName.trim(),
        contact: form.contact.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        industry: form.industry.trim() || "General",
        source: form.source,
        stage: form.stage,
        value: form.value,
        company: form.company,
        notes: form.notes.trim(),
        createdBy: selectedLead.createdBy ?? getCurrentUser()?.name ?? "Admin"
      });

      updateLead(selectedLead.id, updatedLead);
      setFeedback("Lead updated successfully");
      setForm(buildLeadForm(updatedLead));
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to save lead.");
    } finally {
      setIsSavingLead(false);
    }
  }

  async function handleConvertToCustomer() {
    if (!selectedLead) {
      return;
    }

    const alreadyCustomer = customers.some(
      (customer) =>
        customer.email.toLowerCase() === selectedLead.email.toLowerCase() ||
        customer.name.toLowerCase() === selectedLead.companyName.toLowerCase()
    );

    const wonStage = getPreferredStage(selectedLead.company, "Won");

    if (alreadyCustomer) {
      await moveLeadStage(selectedLead.id, wonStage);
      setFeedback("Lead updated to Won");
      return;
    }

    const currentUser = getCurrentUser();

    try {
      const updatedLead = await leadsService.updateLead(selectedLead.id, {
        companyName: selectedLead.companyName,
        contact: selectedLead.contact,
        email: selectedLead.email,
        phone: selectedLead.phone,
        industry: selectedLead.industry,
        source: selectedLead.source,
        stage: wonStage,
        value: selectedLead.value,
        company: selectedLead.company,
        notes: selectedLead.notes,
        createdBy: selectedLead.createdBy ?? currentUser?.name ?? "Admin"
      });

      updateLead(selectedLead.id, updatedLead);
      setForm(buildLeadForm(updatedLead));

      const now = new Date().toISOString().slice(0, 10);
      const customer: Omit<Customer, "id"> = {
        company: selectedLead.company,
        name: selectedLead.companyName,
        contact: selectedLead.contact || "New contact",
        phone: selectedLead.phone || "",
        email: selectedLead.email || `new-${Date.now()}@${selectedLead.companyName.toLowerCase().replace(/\s+/g, "")}.com`,
        status: "Onboarding",
        industry: selectedLead.industry,
        value: selectedLead.value,
        joinedAt: now,
        technicalContactPerson: "",
        technicalContactEmail: "",
        technicalContactPhoneNumber: "",
        addressLine1: "",
        addressLine2: "",
        city: "",
        state: "",
        postalCode: "",
        country: "Sweden",
        billingContact: selectedLead.contact || "New contact",
        billingEmail: selectedLead.email || "",
        installationAddress: "",
        billingAddress: "",
        invoiceEmail: selectedLead.email || "",
        licenseAgreement: "No",
        smsCostInclOre: 0,
        premiumSmsProfitPercent: 0,
        cleancashPeriod: "Yearly",
        cleancashStartDate: now,
        moblinkGuid: "00000000-0000-0000-0000-000000000000",
        vatNumber: "",
        paymentTerms: "30 days",
        smsNumber: selectedLead.phone || "",
        smsOptIn: false,
        smsEnabled: false,
        portalAccess: true,
        preferredLanguage: "English",
        timezone: "Europe/Stockholm",
        internalNotes: selectedLead.notes,
        createdBy: currentUser?.name ?? "Admin"
      };

      const createdCustomer = await customersService.createCustomer(customer);
      createCustomer(createdCustomer);
      setFeedback("Lead converted to customer");
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to convert lead.");
    }
  }

  const kanbanColumns = pipelineStages.map((stage) => ({
    stage,
    leads: pipelineLeads.filter((lead) => lead.stage === stage.name)
  }));

  const activePipelineValue = filteredLeads
    .filter((lead) => lead.stage.toLowerCase() !== "lost")
    .reduce((total, lead) => total + lead.value, 0);

  const actions = (
    <>
      <Tabs tabs={["Pipeline View", "List View"]} active={viewMode} onChange={setViewMode} />
      <Button
        onClick={() => {
          setCreateOpen(true);
          setSelectedLeadId(null);
          setForm(buildInitialForm(scopedCompanyName, defaultStageName));
          setErrors({});
        }}
      >
        <Plus className="mr-2 h-4 w-4" />
        New Lead
      </Button>
    </>
  );

  return (
    <>
      <PageShell
        title="Leads & Pipeline"
        description="Track potential customers through sales stages."
        actions={actions}
      >
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <Select value={companyFilter} onChange={(event) => setCompanyFilter(event.target.value)}>
              <option>All</option>
              {companies.map((company) => (
                <option key={company.id}>{company.name}</option>
              ))}
            </Select>
            <Select value={stageFilter} onChange={(event) => setStageFilter(event.target.value)}>
              <option>All</option>
              {stageFilterOptions.map((stageName) => (
                <option key={stageName}>{stageName}</option>
              ))}
            </Select>
            <Select value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)}>
              <option>All</option>
              {sources.map((source) => (
                <option key={source}>{source}</option>
              ))}
            </Select>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {viewMode === "Pipeline View" && canManageStages ? (
              <Button variant="ghost" onClick={handleAddStage}>
                <Plus className="mr-2 h-4 w-4" />
                Add Stage
              </Button>
            ) : null}
            <div className="flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 shadow-sm">
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Active pipeline</span>
              <span className="text-sm font-semibold text-foreground">{formatCurrency(activePipelineValue, workspaceSettings)}</span>
            </div>
          </div>
        </div>

        {feedback ? (
          <div className="mt-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
            {feedback}
          </div>
        ) : null}

        {pageError ? (
          <div className="mt-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {pageError}
          </div>
        ) : null}

        {showPipelineScopeHint && viewMode === "Pipeline View" ? (
          <div className="mt-4 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
            Showing the {scopedCompanyName} pipeline by default. Pick a company above to manage that company&apos;s stage setup.
          </div>
        ) : null}

        {stageNotice ? (
          <div className="mt-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            {stageNotice}
          </div>
        ) : null}

        {isLoading ? (
          <div className="mt-4 rounded-2xl border border-border bg-card px-6 py-10 text-center text-sm text-muted-foreground">
            Loading leads...
          </div>
        ) : viewMode === "Pipeline View" ? (
          <div className="overflow-x-auto pb-2 pt-4">
            <div className="grid min-w-[1240px] gap-4" style={{ gridTemplateColumns: `repeat(${Math.max(kanbanColumns.length, 1)}, minmax(240px, 1fr))` }}>
              {kanbanColumns.length ? kanbanColumns.map((column, index) => (
                <div
                  key={column.stage.id}
                  className={`rounded-2xl border border-border bg-card p-3 shadow-sm transition-all ${dropStageId === column.stage.id ? "border-slate-400 bg-muted/70 dark:border-slate-500" : ""}`}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDropStageId(column.stage.id);
                  }}
                  onDragLeave={() => setDropStageId((current) => (current === column.stage.id ? null : current))}
                  onDrop={() => {
                    if (draggedLeadId) {
                      void moveLeadStage(draggedLeadId, column.stage.name);
                    }
                    setDraggedLeadId(null);
                  }}
                >
                  <div className="mb-3 space-y-3 px-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        {editingStageId === column.stage.id ? (
                          <Input
                            ref={renameInputRef}
                            value={editingStageName}
                            onChange={(event) => setEditingStageName(event.target.value)}
                            onBlur={() => void commitStageRename(column.stage)}
                            onKeyDown={(event) => {
                              if (event.key === "Enter") {
                                event.preventDefault();
                                void commitStageRename(column.stage);
                              }
                            }}
                            className="h-9"
                          />
                        ) : (
                          <button
                            type="button"
                            onClick={() => beginStageRename(column.stage)}
                            className="text-left text-sm font-semibold text-foreground transition-colors hover:text-slate-200"
                          >
                            {column.stage.name}
                          </button>
                        )}
                        <p className="mt-1 text-xs text-muted-foreground">{column.leads.length} leads</p>
                      </div>
                      <Badge>{column.stage.name}</Badge>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <GripVertical className="h-4 w-4" />
                        <span className="text-[11px] uppercase tracking-[0.2em]">Stage</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => void moveStage(column.stage.id, "up")}
                          disabled={index === 0}
                          className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label={`Move ${column.stage.name} up`}
                        >
                          <ChevronUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void moveStage(column.stage.id, "down")}
                          disabled={index === kanbanColumns.length - 1}
                          className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label={`Move ${column.stage.name} down`}
                        >
                          <ChevronDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteStage(column.stage)}
                          className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-300"
                          aria-label={`Delete ${column.stage.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex max-h-[calc(100vh-18rem)] flex-col gap-3 overflow-y-auto pr-1">
                    {column.leads.length ? (
                      column.leads.map((lead) => (
                        <Card
                          key={lead.id}
                          className="cursor-pointer space-y-3 p-4 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:hover:border-slate-700"
                        >
                          <button
                            type="button"
                            draggable
                            onDragStart={() => {
                              setDraggedLeadId(lead.id);
                              setDropStageId(column.stage.id);
                            }}
                            onDragEnd={() => {
                              setDraggedLeadId(null);
                              setDropStageId(null);
                            }}
                            onClick={() => setSelectedLeadId(lead.id)}
                            className="block w-full text-left"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-sm font-semibold text-foreground">{lead.companyName}</p>
                                <p className="mt-1 text-sm text-muted-foreground">{lead.contact || "No contact yet"}</p>
                              </div>
                              <GripVertical className="mt-0.5 h-4 w-4 text-muted-foreground" />
                            </div>
                            <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                              <p>{lead.email || "No email added"}</p>
                              <p>{lead.phone || "No phone added"}</p>
                            </div>
                            <div className="mt-3 flex items-center gap-2">
                              <CircleDollarSign className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm font-medium text-foreground">{formatCurrency(lead.value, workspaceSettings)}</span>
                            </div>
                            <div className="mt-3 flex flex-wrap items-center gap-2">
                              <Badge>{lead.company}</Badge>
                              <Badge>{lead.source}</Badge>
                              <Badge>{lead.industry}</Badge>
                            </div>
                          </button>
                        </Card>
                      ))
                    ) : (
                      <div className="rounded-2xl border border-dashed border-border bg-muted/40 px-4 py-8 text-center text-sm text-muted-foreground">
                        No leads
                      </div>
                    )}
                  </div>
                </div>
              )) : (
                <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-10 text-center text-sm text-muted-foreground">
                  No stages configured for this company yet.
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
          <DataTable columns={listColumns}>
            {paginatedListLeads.length === 0 ? (
              <TableRow>
                <td colSpan={5} className="border-b border-border px-4 py-10 text-center text-sm text-muted-foreground">
                  No leads found.
                </td>
              </TableRow>
            ) : null}
            {paginatedListLeads.map((lead) => (
              <TableRow key={lead.id} className="cursor-pointer" onClick={() => setSelectedLeadId(lead.id)}>
                <TableCell>
                  <div>
                    <p className="font-medium">{lead.companyName}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{lead.company}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="space-y-1">
                    <p>{lead.contact || "No contact"}</p>
                    <p className="text-xs text-muted-foreground">{lead.email || lead.phone || "No contact details"}</p>
                  </div>
                </TableCell>
                <TableCell><Badge>{lead.stage}</Badge></TableCell>
                <TableCell>{formatCurrency(lead.value, workspaceSettings)}</TableCell>
                <TableCell><Badge>{lead.source}</Badge></TableCell>
              </TableRow>
            ))}
          </DataTable>
          <DataTableFooter
            totalItems={sortedListLeads.length}
            page={listPage}
            totalPages={listTotalPages}
            pageSize={listPageSize}
            onPageSizeChange={handleListPageSizeChange}
            onPrevious={() => setListPage((value) => value - 1)}
            onNext={() => setListPage((value) => value + 1)}
          />
          </div>
        )}
      </PageShell>

      <div
        className={`fixed inset-0 z-50 transition-all duration-300 ${createOpen || selectedLead ? "pointer-events-auto bg-slate-950/55 backdrop-blur-sm" : "pointer-events-none bg-transparent"}`}
        onClick={closeDrawer}
      >
        <aside
          className={`absolute inset-y-0 right-0 flex h-full w-full max-w-[520px] flex-col border-l border-border bg-background shadow-2xl transition-transform duration-300 ${createOpen || selectedLead ? "translate-x-0" : "translate-x-full"}`}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-start justify-between border-b border-border px-6 py-5">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                {createOpen ? "New Lead" : selectedLead?.companyName ?? "Lead Detail"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {createOpen ? "Capture a new opportunity and place it into the pipeline." : "Review lead details, activity, and next sales actions."}
              </p>
            </div>
            <button
              type="button"
              onClick={closeDrawer}
              className="rounded-lg p-2 text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {createOpen || selectedLead ? (
            <>
              <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
                {!createOpen && selectedLead ? (
                  <>
                    <Card className="space-y-4 p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge>{form.stage}</Badge>
                        <Badge>{selectedLead.company}</Badge>
                        <Badge>{selectedLead.source}</Badge>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="rounded-2xl bg-muted p-4">
                          <p className="text-xs uppercase tracking-wide text-muted-foreground">Contact</p>
                          <p className="mt-3 text-lg font-semibold text-foreground">{selectedLead.contact || "No contact added"}</p>
                          <p className="mt-2 text-sm text-muted-foreground">{selectedLead.email || "No email added"}</p>
                          <p className="mt-1 text-sm text-muted-foreground">{selectedLead.phone || "No phone added"}</p>
                        </div>
                        <div className="rounded-2xl bg-muted p-4">
                          <p className="text-xs uppercase tracking-wide text-muted-foreground">Lead Value</p>
                          <p className="mt-3 text-lg font-semibold text-foreground">{formatCurrency(selectedLead.value, workspaceSettings)}</p>
                          <p className="mt-2 text-sm text-muted-foreground">{selectedLead.industry}</p>
                          <p className="mt-1 text-sm text-muted-foreground">{selectedLead.company}</p>
                        </div>
                      </div>
                    </Card>

                    <Card className="space-y-4 p-5">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-foreground">Sales Actions</p>
                          <p className="mt-1 text-xs text-muted-foreground">Move stage or convert the lead into a customer record.</p>
                        </div>
                        <ArrowRightLeft className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <Select value={form.stage} onChange={(event) => updateForm("stage", event.target.value)}>
                        {formStages.map((stage) => (
                          <option key={stage.id} value={stage.name}>
                            {stage.name}
                          </option>
                        ))}
                      </Select>
                      <Button onClick={() => void handleConvertToCustomer()}>Convert to Customer</Button>
                    </Card>
                  </>
                ) : null}

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Company Name</label>
                  <Input value={form.companyName} onChange={(event) => updateForm("companyName", event.target.value)} placeholder="Company name" />
                  {errors.companyName ? <p className="text-xs text-rose-500">{errors.companyName}</p> : null}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Contact Person</label>
                    <Input value={form.contact} onChange={(event) => updateForm("contact", event.target.value)} placeholder="Contact person" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Phone</label>
                    <Input value={form.phone} onChange={(event) => updateForm("phone", event.target.value)} placeholder="+46 70..." />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Email</label>
                    <Input value={form.email} onChange={(event) => updateForm("email", event.target.value)} placeholder="contact@company.com" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Industry</label>
                    <SearchableSelect
                      value={form.industry}
                      options={industryOptions}
                      onChange={(value) => updateForm("industry", value)}
                      placeholder="Select industry"
                      searchPlaceholder="Search industry..."
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Lead Source</label>
                    <Select value={form.source} onChange={(event) => updateForm("source", event.target.value as LeadSource)}>
                      {sources.map((source) => (
                        <option key={source}>{source}</option>
                      ))}
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Stage</label>
                    <Select value={form.stage} onChange={(event) => updateForm("stage", event.target.value)}>
                      {formStages.map((stage) => (
                        <option key={stage.id} value={stage.name}>
                          {stage.name}
                        </option>
                      ))}
                    </Select>
                    {errors.stage ? <p className="text-xs text-rose-500">{errors.stage}</p> : null}
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Estimated Value (SEK)</label>
                    <Input
                      type="number"
                      min={0}
                      value={form.value}
                      onChange={(event) => updateForm("value", Number(event.target.value) || 0)}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Company</label>
                    <Select value={form.company} onChange={(event) => updateForm("company", event.target.value)}>
                      {companies.map((company) => (
                        <option key={company.id}>{company.name}</option>
                      ))}
                    </Select>
                    {errors.company ? <p className="text-xs text-rose-500">{errors.company}</p> : null}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Notes</label>
                  <textarea
                    value={form.notes}
                    onChange={(event) => updateForm("notes", event.target.value)}
                    rows={5}
                    placeholder="Capture discovery notes, blockers, and next steps."
                    className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-slate-300 focus:ring-2 focus:ring-slate-200 dark:focus:border-slate-600 dark:focus:ring-slate-800"
                  />
                </div>

                {!createOpen && selectedLead ? (
                  <Card className="space-y-4 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-foreground">Tasks</p>
                        <p className="mt-1 text-xs text-muted-foreground">Track follow-ups linked to this lead.</p>
                      </div>
                      <Button variant="secondary" onClick={openCreateTaskModal}>
                        <Plus className="mr-2 h-4 w-4" />
                        Create Task
                      </Button>
                    </div>
                    <div className="space-y-3">
                      {selectedLeadTasks.map((task) => (
                        <div key={task.id} className="rounded-2xl border border-border bg-muted px-4 py-3">
                          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                            <div>
                              <p className="text-sm font-medium text-foreground">{task.title}</p>
                              <p className="mt-1 text-xs text-muted-foreground">{task.description || "No description added."}</p>
                              <p className="mt-2 text-xs text-muted-foreground">
                                {task.assignedTo} {task.dueDate ? `• Due ${formatDate(task.dueDate, workspaceSettings)}` : "• No due date"}
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge>{task.status}</Badge>
                              <Select value={task.status} onChange={(event) => updateLeadTaskStatus(task, event.target.value as TaskStatus)}>
                                {taskStatusOptions.map((status) => (
                                  <option key={status} value={status}>
                                    {status}
                                  </option>
                                ))}
                              </Select>
                            </div>
                          </div>
                          <div className="mt-3 flex flex-wrap justify-end gap-2">
                            <Button variant="secondary" onClick={() => openEditTaskModal(task)}>
                              Edit
                            </Button>
                            {task.status !== "Done" ? (
                              <Button variant="secondary" onClick={() => updateLeadTaskStatus(task, "Done")}>
                                Mark as Done
                              </Button>
                            ) : null}
                            <Button variant="ghost" onClick={() => removeLeadTask(task.id)}>
                              Delete
                            </Button>
                          </div>
                        </div>
                      ))}
                      {selectedLeadTasks.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-border bg-card px-4 py-8 text-center text-sm text-muted-foreground">
                          No tasks linked to this lead yet.
                        </div>
                      ) : null}
                    </div>
                  </Card>
                ) : null}

                {!createOpen && selectedLead ? (
                  <Card className="space-y-4 p-5">
                    <div className="flex items-center gap-2">
                      <UserRound className="h-4 w-4 text-muted-foreground" />
                      <p className="text-sm font-semibold text-foreground">Activity Timeline</p>
                    </div>
                    <div className="space-y-3">
                      {selectedLead.activity.map((item) => (
                        <div key={item.id} className="rounded-2xl bg-muted px-4 py-3">
                          <p className="text-sm text-foreground">{item.action}</p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {formatDate(item.createdAt, workspaceSettings)}
                            {item.createdBy ? ` by ${item.createdBy}` : ""}
                          </p>
                        </div>
                      ))}
                    </div>
                  </Card>
                ) : null}
              </div>

              <div className="sticky bottom-0 flex items-center justify-end gap-3 border-t border-border bg-background px-6 py-4">
                {!createOpen && selectedLead ? (
                  <Button variant="ghost" onClick={() => setDeleteModalLead(selectedLead)} disabled={isSavingLead}>
                    Delete Lead
                  </Button>
                ) : null}
                <Button variant="ghost" onClick={closeDrawer}>
                  Cancel
                </Button>
                <Button onClick={() => void (createOpen ? handleCreateLead() : handleSaveLead())} disabled={Object.keys(validate(form)).length > 0 || isSavingLead}>
                  {isSavingLead ? "Saving..." : createOpen ? "Create Lead" : "Save Lead"}
                </Button>
              </div>
            </>
          ) : null}
        </aside>
      </div>

      <div
        className={`fixed inset-0 z-[60] transition-all duration-300 ${taskModalOpen ? "pointer-events-auto bg-slate-950/55 backdrop-blur-sm" : "pointer-events-none bg-transparent"}`}
        onClick={() => setTaskModalOpen(false)}
      >
        <aside
          className={`absolute inset-y-0 right-0 flex h-full w-full max-w-[460px] flex-col border-l border-border bg-background shadow-2xl transition-transform duration-300 ${taskModalOpen ? "translate-x-0" : "translate-x-full"}`}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-start justify-between border-b border-border px-6 py-5">
            <div>
              <h2 className="text-lg font-semibold text-foreground">{editingTaskId ? "Edit Task" : "Create Task"}</h2>
              <p className="mt-1 text-sm text-muted-foreground">Create a simple follow-up linked to this lead.</p>
            </div>
            <button
              type="button"
              onClick={() => setTaskModalOpen(false)}
              className="rounded-lg p-2 text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {taskError ? (
              <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{taskError}</div>
            ) : null}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Title</label>
              <Input value={taskForm.title} onChange={(event) => updateLeadTaskForm("title", event.target.value)} placeholder="Task title" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Description</label>
              <textarea
                rows={5}
                value={taskForm.description}
                onChange={(event) => updateLeadTaskForm("description", event.target.value)}
                placeholder="Description"
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-slate-300 focus:ring-2 focus:ring-slate-200 dark:focus:border-slate-600 dark:focus:ring-slate-800"
              />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Status</label>
                <Select value={taskForm.status} onChange={(event) => updateLeadTaskForm("status", event.target.value as TaskStatus)}>
                  {taskStatusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Assigned To</label>
                <Select value={taskForm.assignedTo} onChange={(event) => updateLeadTaskForm("assignedTo", event.target.value)}>
                  {users.map((user) => (
                    <option key={user.id} value={user.name}>
                      {user.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Due Date</label>
              <Input type="date" value={taskForm.dueDate} onChange={(event) => updateLeadTaskForm("dueDate", event.target.value)} />
            </div>
          </div>
          <div className="flex items-center justify-end gap-3 border-t border-border bg-background px-6 py-4">
            <Button variant="ghost" onClick={() => setTaskModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveLeadTask}>Save</Button>
          </div>
        </aside>
      </div>

      <ConfirmationDialog
        open={Boolean(deleteModalLead)}
        onCancel={() => setDeleteModalLead(null)}
        onConfirm={() => void confirmDeleteLead()}
        title="Delete Lead?"
        cancelLabel="Keep Lead"
        confirmLabel={isDeletingLead ? "Deleting..." : "Delete Lead"}
        confirmDisabled={isDeletingLead}
        cancelDisabled={isDeletingLead}
        description={(
          <>
            <p>
              Are you sure you want to delete <span className="font-semibold text-foreground">{deleteModalLead?.companyName ?? "this lead"}</span>?
            </p>
          </>
        )}
      />
    </>
  );
}
