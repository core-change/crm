"use client";

import { useEffect, useMemo, useState } from "react";
import { useAppStore } from "@/store/app-store";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { formatCurrency } from "@/lib/utils";
import { companiesService } from "@/services/companies-service";
import type { Company } from "@/types";

export function CompanyGrid({
  showCreateButton = true,
  open,
  onOpenChange
}: {
  showCreateButton?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const companies = useAppStore((state) => state.companies);
  const selectedCompany = useAppStore((state) => state.selectedCompany);
  const addCompany = useAppStore((state) => state.addCompany);
  const deleteCompany = useAppStore((state) => state.deleteCompany);
  const setCompanies = useAppStore((state) => state.setCompanies);
  const updateCompany = useAppStore((state) => state.updateCompany);
  const setSelectedCompany = useAppStore((state) => state.setSelectedCompany);
  const [internalOpen, setInternalOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [editingCompanyId, setEditingCompanyId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [accent, setAccent] = useState("bg-slate-900");
  const [pageError, setPageError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const modalOpen = open ?? internalOpen;
  const editingCompany = useMemo(
    () => companies.find((company) => company.id === editingCompanyId) ?? null,
    [companies, editingCompanyId]
  );

  useEffect(() => {
    void loadCompanies();
  }, []);

  useEffect(() => {
    if (modalOpen && !editingCompanyId && open) {
      resetForm();
    }
  }, [editingCompanyId, modalOpen, open]);

  function setModalOpen(next: boolean) {
    onOpenChange?.(next);
    if (open === undefined) {
      setInternalOpen(next);
    }

    if (!next) {
      setConfirmDeleteOpen(false);
      resetForm();
    }
  }

  async function loadCompanies() {
    setIsLoading(true);
    setPageError("");

    try {
      const response = await companiesService.getCompanies();
      setCompanies(response);
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to load companies.");
    } finally {
      setIsLoading(false);
    }
  }

  function resetForm() {
    setConfirmDeleteOpen(false);
    setEditingCompanyId(null);
    setName("");
    setDescription("");
    setAccent("bg-slate-900");
  }

  function openEditCompany(company: Company) {
    setEditingCompanyId(company.id);
    setName(company.name);
    setDescription(company.description);
    setAccent(company.accent);
    setPageError("");
    setModalOpen(true);
  }

  async function handleSaveCompany() {
    const trimmedName = name.trim();
    if (!trimmedName) {
      return;
    }

    setIsSaving(true);
    setPageError("");

    try {
      const payload = {
        name: trimmedName,
        description: description.trim(),
        accent
      };

      if (editingCompany) {
        const updatedCompany = await companiesService.updateCompany(editingCompany.id, payload);
        updateCompany(editingCompany.id, updatedCompany);

        if (selectedCompany === editingCompany.name) {
          setSelectedCompany(updatedCompany.name);
        }
      } else {
        const createdCompany = await companiesService.createCompany(payload);
        addCompany(createdCompany);
        setSelectedCompany(createdCompany.name);
      }

      setModalOpen(false);
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to save company.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteCompany() {
    if (!editingCompany) {
      return;
    }

    setIsDeleting(true);
    setPageError("");

    try {
      const deletedCompany = await companiesService.deleteCompany(editingCompany.id);
      deleteCompany(editingCompany.id);

      if (selectedCompany === deletedCompany.name) {
        setSelectedCompany("ALL");
      }

      setConfirmDeleteOpen(false);
      setModalOpen(false);
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to delete company.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      {showCreateButton ? (
        <div className="mb-5 flex justify-end">
          <Button onClick={() => setModalOpen(true)}>New Company</Button>
        </div>
      ) : null}
      {pageError ? <p className="mb-4 text-sm text-rose-400">{pageError}</p> : null}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {isLoading ? (
          <Card className="md:col-span-2 xl:col-span-4">
            <p className="text-sm text-muted-foreground">Loading companies...</p>
          </Card>
        ) : null}
        {companies.map((company) => {
          const active = selectedCompany === company.name;

          return (
            <Card key={company.id} className="hover:-translate-y-0.5 hover:shadow-soft">
              <div className={`mb-5 h-2 w-full rounded-full ${company.accent}`} />
              <CardHeader title={company.name} meta={company.description} />
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Customers</span>
                  <span className="text-sm font-semibold">0</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Revenue</span>
                  <span className="text-sm font-semibold">{formatCurrency(0)}</span>
                </div>
                <div className="flex items-center justify-between gap-3 pt-1">
                  <Button
                    variant={active ? "primary" : "secondary"}
                    onClick={() => setSelectedCompany(company.name)}
                    className="min-w-[116px] rounded-xl px-5"
                  >
                    {active ? "Selected" : "View"}
                  </Button>
                  <Button variant="ghost" onClick={() => openEditCompany(company)} className="px-2 text-sm font-medium text-muted-foreground hover:text-foreground">
                    Edit
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingCompany ? "Edit Company" : "Create Company"}>
        <div className="grid gap-4">
          <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Company name" />
          <Input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Description" />
          <div className="grid gap-3 md:grid-cols-4">
            {[
              "bg-slate-900",
              "bg-emerald-600",
              "bg-sky-600",
              "bg-amber-500"
            ].map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setAccent(option)}
                className={`h-11 rounded-xl border transition-all ${option} ${accent === option ? "ring-2 ring-offset-2 ring-slate-400 dark:ring-slate-500" : "opacity-80 hover:opacity-100"}`}
              />
            ))}
          </div>
        </div>
        <div className="mt-6 flex items-center justify-between gap-3">
          <div>
            {editingCompany ? (
              <Button
                type="button"
                variant="destructive"
                onClick={() => setConfirmDeleteOpen(true)}
                disabled={isDeleting || isSaving}
              >
                Delete Company
              </Button>
            ) : null}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => void handleSaveCompany()} disabled={!name.trim() || isSaving}>
              {isSaving ? "Saving..." : editingCompany ? "Save Changes" : "Create Company"}
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmationDialog
        open={confirmDeleteOpen}
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={() => void handleDeleteCompany()}
        title="Delete Company?"
        cancelLabel="Keep Company"
        confirmLabel={isDeleting ? "Deleting..." : "Delete Company"}
        confirmDisabled={isDeleting}
        cancelDisabled={isDeleting}
        description={
          <>
            <p>
              Are you sure you want to delete <span className="font-semibold text-foreground">{editingCompany?.name ?? "this company"}</span>?
            </p>
          </>
        }
      />
    </>
  );
}
