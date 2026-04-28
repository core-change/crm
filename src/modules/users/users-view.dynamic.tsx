"use client";

import { useEffect, useMemo, useState } from "react";
import { Edit3, ShieldCheck, Trash2, UserPlus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { DataTable, DataTableFooter, TableCell, TableRow, type DataTableColumn, type PageSizeOption } from "@/components/ui/table";
import { Tabs } from "@/components/ui/tabs";
import { userManagementService } from "@/services/user-management-service";
import { useAppStore } from "@/store/app-store";
import { Company, PermissionModule, RoleDefinition, User, UserRole } from "@/types";

type CreateUserForm = {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  companyAccess: string[];
  status: "Active" | "Inactive";
};

const initialForm: CreateUserForm = {
  name: "",
  email: "",
  password: "",
  role: "Support",
  companyAccess: [],
  status: "Active"
};

const modulesOrder: PermissionModule[] = [
  "Dashboard",
  "Companies",
  "Customers",
  "Tickets",
  "Invoices",
  "Projects",
  "Tasks",
  "Users",
  "Reports"
];

type UserSortKey = "name" | "role" | "company" | "email" | "status";
type RoleSortKey = "name" | "description";

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function toFormStatus(status: User["status"]): "Active" | "Inactive" {
  return status === "Inactive" || status === "Offline" ? "Inactive" : "Active";
}

export function DynamicUsersView() {
  const selectedCompany = useAppStore((state) => state.selectedCompany);
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [activeTab, setActiveTab] = useState("Users");
  const [createOpen, setCreateOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [selectedRoleName, setSelectedRoleName] = useState<UserRole | null>(null);
  const [form, setForm] = useState<CreateUserForm>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pageError, setPageError] = useState("");
  const [usersPage, setUsersPage] = useState(1);
  const [usersPageSize, setUsersPageSize] = useState<PageSizeOption>(25);
  const [usersSortKey, setUsersSortKey] = useState<UserSortKey>("name");
  const [usersSortDirection, setUsersSortDirection] = useState<"asc" | "desc">("asc");
  const [rolesPage, setRolesPage] = useState(1);
  const [rolesPageSize, setRolesPageSize] = useState<PageSizeOption>(25);
  const [rolesSortKey, setRolesSortKey] = useState<RoleSortKey>("name");
  const [rolesSortDirection, setRolesSortDirection] = useState<"asc" | "desc">("asc");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [pendingDeleteUser, setPendingDeleteUser] = useState<User | null>(null);

  const selectedRole = useMemo(() => roles.find((role) => role.name === selectedRoleName) ?? null, [roles, selectedRoleName]);
  const filteredUsers = useMemo(() => {
    if (selectedCompany === "ALL") {
      return users;
    }

    return users.filter((user) => user.company === selectedCompany || user.companyAccess.includes(selectedCompany));
  }, [selectedCompany, users]);
  const sortedUsers = useMemo(() => {
    const direction = usersSortDirection === "asc" ? 1 : -1;
    return [...filteredUsers].sort((left, right) => String(left[usersSortKey]).localeCompare(String(right[usersSortKey]), undefined, { sensitivity: "base" }) * direction);
  }, [filteredUsers, usersSortDirection, usersSortKey]);
  const usersEffectivePageSize = usersPageSize === "All" ? Math.max(sortedUsers.length, 1) : usersPageSize;
  const paginatedUsers = sortedUsers.slice((usersPage - 1) * usersEffectivePageSize, usersPage * usersEffectivePageSize);
  const usersTotalPages = Math.max(1, Math.ceil(sortedUsers.length / usersEffectivePageSize));
  const sortedRoles = useMemo(() => {
    const direction = rolesSortDirection === "asc" ? 1 : -1;
    return [...roles].sort((left, right) => String(left[rolesSortKey]).localeCompare(String(right[rolesSortKey]), undefined, { sensitivity: "base" }) * direction);
  }, [roles, rolesSortDirection, rolesSortKey]);
  const rolesEffectivePageSize = rolesPageSize === "All" ? Math.max(sortedRoles.length, 1) : rolesPageSize;
  const paginatedRoles = sortedRoles.slice((rolesPage - 1) * rolesEffectivePageSize, rolesPage * rolesEffectivePageSize);
  const rolesTotalPages = Math.max(1, Math.ceil(sortedRoles.length / rolesEffectivePageSize));

  const userColumns: DataTableColumn[] = [
    { key: "user", label: "User", sortable: true, sortDirection: usersSortKey === "name" ? usersSortDirection : null, onSort: () => handleUsersSort("name") },
    { key: "role", label: "Role", sortable: true, sortDirection: usersSortKey === "role" ? usersSortDirection : null, onSort: () => handleUsersSort("role") },
    { key: "company", label: "Company", sortable: true, sortDirection: usersSortKey === "company" ? usersSortDirection : null, onSort: () => handleUsersSort("company") },
    { key: "email", label: "Email", sortable: true, sortDirection: usersSortKey === "email" ? usersSortDirection : null, onSort: () => handleUsersSort("email") },
    { key: "status", label: "Status", sortable: true, sortDirection: usersSortKey === "status" ? usersSortDirection : null, onSort: () => handleUsersSort("status") }
  ];
  const roleColumns: DataTableColumn[] = [
    { key: "role", label: "Role", sortable: true, sortDirection: rolesSortKey === "name" ? rolesSortDirection : null, onSort: () => handleRolesSort("name") },
    { key: "description", label: "Description", sortable: true, sortDirection: rolesSortKey === "description" ? rolesSortDirection : null, onSort: () => handleRolesSort("description") },
    { key: "actions", label: "Actions" }
  ];

  useEffect(() => {
    void loadReferenceData();
  }, []);

  useEffect(() => {
    if (!createOpen && !selectedRole) {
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
  }, [createOpen, selectedRole]);

  useEffect(() => {
    setUsersPage((current) => Math.min(current, usersTotalPages));
  }, [usersTotalPages]);

  useEffect(() => {
    setRolesPage((current) => Math.min(current, rolesTotalPages));
  }, [rolesTotalPages]);

  async function loadReferenceData() {
    setIsLoading(true);
    setPageError("");

    try {
      const [usersResponse, rolesResponse, companiesResponse] = await Promise.all([
        userManagementService.getUsers(),
        userManagementService.getRoles(),
        userManagementService.getCompanies()
      ]);

      setUsers(usersResponse);
      setRoles(rolesResponse);
      setCompanies(companiesResponse);
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to load users data.");
    } finally {
      setIsLoading(false);
    }
  }

  function openCreateDrawer() {
    setEditingUserId(null);
    setForm(initialForm);
    setErrors({});
    setSelectedRoleName(null);
    setCreateOpen(true);
  }

  function openEditDrawer(user: User) {
    setEditingUserId(user.id);
    setSelectedRoleName(null);
    setForm({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
      companyAccess: [...user.companyAccess],
      status: toFormStatus(user.status)
    });
    setErrors({});
    setCreateOpen(true);
  }

  function closeDrawer() {
    setCreateOpen(false);
    setEditingUserId(null);
    setSelectedRoleName(null);
    setForm(initialForm);
    setErrors({});
  }

  function openDeleteConfirmation(user: User) {
    setPendingDeleteUser(user);
  }

  function closeDeleteConfirmation() {
    if (isDeleting) {
      return;
    }

    setPendingDeleteUser(null);
  }

  function validate(nextForm: CreateUserForm) {
    const nextErrors: Record<string, string> = {};

    if (!nextForm.name.trim()) {
      nextErrors.name = "Full name is required.";
    }

    if (!nextForm.email.trim()) {
      nextErrors.email = "Email is required.";
    }

    if (!nextForm.companyAccess.length) {
      nextErrors.companyAccess = "Select at least one company.";
    }

    return nextErrors;
  }

  function updateForm<K extends keyof CreateUserForm>(key: K, value: CreateUserForm[K]) {
    const nextForm = { ...form, [key]: value };
    setForm(nextForm);
    setErrors(validate(nextForm));
  }

  function toggleCompanyAccess(companyName: string) {
    const companyAccess = form.companyAccess.includes(companyName)
      ? form.companyAccess.filter((item) => item !== companyName)
      : [...form.companyAccess, companyName];

    updateForm("companyAccess", companyAccess);
  }

  function handleUsersSort(nextKey: UserSortKey) {
    setUsersPage(1);
    if (usersSortKey === nextKey) {
      setUsersSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }

    setUsersSortKey(nextKey);
    setUsersSortDirection("asc");
  }

  function handleRolesSort(nextKey: RoleSortKey) {
    setRolesPage(1);
    if (rolesSortKey === nextKey) {
      setRolesSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }

    setRolesSortKey(nextKey);
    setRolesSortDirection("asc");
  }

  function handleUsersPageSizeChange(value: string) {
    setUsersPageSize(value === "All" ? "All" : Number(value) as Exclude<PageSizeOption, "All">);
    setUsersPage(1);
  }

  function handleRolesPageSizeChange(value: string) {
    setRolesPageSize(value === "All" ? "All" : Number(value) as Exclude<PageSizeOption, "All">);
    setRolesPage(1);
  }

  async function handleSubmitUser() {
    const nextErrors = validate(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSaving(true);
    setPageError("");

    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        companyAccess: form.companyAccess,
        status: form.status
      };

      if (editingUserId) {
        await userManagementService.updateUser(editingUserId, payload);
      } else {
        await userManagementService.createUser(payload);
      }

      await loadReferenceData();
      closeDrawer();
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to save user.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeactivateUser(userOverride?: User) {
    const userToDeactivate = userOverride ?? users.find((user) => user.id === editingUserId);
    if (!userToDeactivate) {
      return;
    }

    setIsDeleting(true);
    setPageError("");

    try {
      await userManagementService.softDeleteUser(userToDeactivate.id);
      await loadReferenceData();
      setPendingDeleteUser(null);
      closeDrawer();
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to deactivate user.");
    } finally {
      setIsDeleting(false);
    }
  }

  const drawerOpen = createOpen || Boolean(selectedRole);
  const supportRole = roles.find((role) => role.name === "Support");
  const supportCanDeleteUsers = supportRole?.permissions.find((permission) => permission.module === "Users")?.delete ?? false;
  const isCreateDisabled = Object.keys(validate(form)).length > 0 || isSaving;

  return (
    <>
      <div className="space-y-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">Users</h1>
            {pageError ? <p className="mt-2 text-sm text-rose-400">{pageError}</p> : null}
          </div>
          <Button onClick={openCreateDrawer}>
            <UserPlus className="mr-2 h-4 w-4" />
            Create User
          </Button>
        </div>

        <Tabs tabs={["Users", "Roles & Permissions"]} active={activeTab} onChange={setActiveTab} />

        {activeTab === "Users" ? (
          <div className="space-y-4">
            <DataTable columns={userColumns}>
              {isLoading ? (
                <TableRow><td colSpan={5} className="border-b border-border px-4 py-3 align-top text-sm text-foreground">Loading users...</td></TableRow>
              ) : paginatedUsers.length > 0 ? (
                paginatedUsers.map((user) => (
                  <TableRow key={user.id} className="cursor-pointer" onClick={() => openEditDrawer(user)}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-slate-900 text-[11px] font-semibold text-white dark:bg-white dark:text-slate-900">
                          {initials(user.name)}
                        </div>
                        <span className="font-medium">{user.name}</span>
                      </div>
                    </TableCell>
                    <TableCell><Badge>{user.role}</Badge></TableCell>
                    <TableCell><Badge>{user.company}</Badge></TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Badge>{user.status}</Badge>
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={(event) => {
                            event.stopPropagation();
                            openDeleteConfirmation(user);
                          }}
                          disabled={isDeleting}
                          className="min-h-0 rounded-lg px-2 py-1 text-rose-300 hover:bg-rose-500/10 hover:text-rose-200"
                        >
                          <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow><td colSpan={5} className="border-b border-border px-4 py-3 align-top text-sm text-foreground">No users found.</td></TableRow>
              )}
            </DataTable>
            <DataTableFooter
              totalItems={sortedUsers.length}
              page={usersPage}
              totalPages={usersTotalPages}
              pageSize={usersPageSize}
              onPageSizeChange={handleUsersPageSizeChange}
              onPrevious={() => setUsersPage((value) => value - 1)}
              onNext={() => setUsersPage((value) => value + 1)}
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
              <p className="text-sm font-medium text-foreground">Permission Preview</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Support role delete access is currently {supportCanDeleteUsers ? "enabled" : "disabled"}, so destructive actions stay hidden or disabled in the UI.
              </p>
            </div>

            <DataTable columns={roleColumns}>
              {isLoading ? (
                <TableRow><td colSpan={3} className="border-b border-border px-4 py-3 align-top text-sm text-foreground">Loading roles...</td></TableRow>
              ) : (
                paginatedRoles.map((role) => (
                  <TableRow key={role.id}>
                    <TableCell><Badge>{role.name}</Badge></TableCell>
                    <TableCell>{role.description}</TableCell>
                    <TableCell>
                      <Button variant="ghost" onClick={() => setSelectedRoleName(role.name)}>
                        <Edit3 className="mr-2 h-4 w-4" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </DataTable>
            <DataTableFooter
              totalItems={sortedRoles.length}
              page={rolesPage}
              totalPages={rolesTotalPages}
              pageSize={rolesPageSize}
              onPageSizeChange={handleRolesPageSizeChange}
              onPrevious={() => setRolesPage((value) => value - 1)}
              onNext={() => setRolesPage((value) => value + 1)}
            />
          </div>
        )}
      </div>

      <div className={`fixed inset-0 z-50 transition-all duration-300 ${drawerOpen ? "pointer-events-auto bg-slate-950/55 backdrop-blur-sm" : "pointer-events-none bg-transparent"}`} onClick={closeDrawer}>
        <aside className={`absolute inset-y-0 right-0 flex h-full w-full max-w-[480px] flex-col border-l border-border bg-background shadow-2xl transition-transform duration-300 ${drawerOpen ? "translate-x-0" : "translate-x-full"}`} onClick={(event) => event.stopPropagation()}>
      <div className="flex items-start justify-between border-b border-border px-6 py-5">
            <div>
              <h2 className="text-lg font-semibold text-foreground">{createOpen ? (editingUserId ? "Edit User" : "Create User") : selectedRole?.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {createOpen ? "Save a user with dynamic companies and roles from the database." : "Review role permissions across CRM modules."}
              </p>
            </div>
            <button type="button" onClick={closeDrawer} className="rounded-lg p-2 text-muted-foreground transition-all hover:bg-muted hover:text-foreground">
              <X className="h-5 w-5" />
            </button>
          </div>

          {createOpen ? (
            <>
              <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Full Name</label>
                  <Input value={form.name} onChange={(event) => updateForm("name", event.target.value)} placeholder="Full name" disabled={isSaving} />
                  {errors.name ? <p className="text-xs text-rose-500">{errors.name}</p> : null}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Email</label>
                  <Input value={form.email} onChange={(event) => updateForm("email", event.target.value)} placeholder="name@company.com" disabled={isSaving} />
                  {errors.email ? <p className="text-xs text-rose-500">{errors.email}</p> : null}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Password</label>
                  <Input type="password" value={form.password} onChange={(event) => updateForm("password", event.target.value)} placeholder={editingUserId ? "Leave blank to keep current password" : "Password"} disabled={isSaving} />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Role</label>
                    <Select value={form.role} onChange={(event) => updateForm("role", event.target.value as UserRole)} disabled={isSaving}>
                      {roles.map((role) => <option key={role.id} value={role.name}>{role.name}</option>)}
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Status</label>
                    <Select value={form.status} onChange={(event) => updateForm("status", event.target.value as "Active" | "Inactive")} disabled={isSaving}>
                      <option>Active</option>
                      <option>Inactive</option>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Company Access</label>
                  <div className="space-y-2 rounded-2xl border border-border bg-card p-2">
                    {companies.map((entry) => (
                      <button key={entry.id} type="button" onClick={() => toggleCompanyAccess(entry.name)} className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-all hover:bg-muted" disabled={isSaving}>
                        <div>
                          <p className="text-sm font-medium text-foreground">{entry.name}</p>
                          <p className="text-xs text-muted-foreground">{entry.description}</p>
                        </div>
                        {form.companyAccess.includes(entry.name) ? <Badge>{entry.name}</Badge> : null}
                      </button>
                    ))}
                  </div>
                  {errors.companyAccess ? <p className="text-xs text-rose-500">{errors.companyAccess}</p> : null}
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 border-t border-border bg-background px-6 py-4">
                {editingUserId ? <Button variant="destructive" onClick={() => {
                  const userToDelete = users.find((user) => user.id === editingUserId);
                  if (userToDelete) {
                    openDeleteConfirmation(userToDelete);
                  }
                }} disabled={isSaving || isDeleting}>{isDeleting && pendingDeleteUser?.id === editingUserId ? "Deleting..." : "Delete User"}</Button> : null}
                <Button variant="ghost" onClick={closeDrawer} disabled={isSaving || isDeleting}>Cancel</Button>
                <Button disabled={Object.keys(validate(form)).length > 0 || isSaving} onClick={() => void handleSubmitUser()}>
                  {isSaving ? "Saving..." : editingUserId ? "Update User" : "Create User"}
                </Button>
              </div>
            </>
          ) : selectedRole ? (
            <>
              <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
                <section className="rounded-2xl border border-border bg-card/80 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                        <Badge>{selectedRole.name}</Badge>
                      </div>
                      <p className="mt-3 text-sm text-muted-foreground">{selectedRole.description}</p>
                    </div>
                    {selectedRole.name === "Admin" ? <Badge>Full Access</Badge> : <Badge>Restricted</Badge>}
                  </div>
                </section>
                <section className="overflow-hidden rounded-2xl border border-border bg-card/80">
                  <div className="border-b border-border px-5 py-4">
                    <p className="text-sm font-medium text-foreground">Permissions Matrix</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[420px] text-left">
                      <thead className="bg-muted">
                        <tr>{["Module", "View", "Create", "Edit", "Delete"].map((label) => <th key={label} className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</th>)}</tr>
                      </thead>
                      <tbody>
                        {modulesOrder.map((moduleName) => {
                          const permission = selectedRole.permissions.find((entry) => entry.module === moduleName);
                          if (!permission) return null;

                          return (
                            <tr key={moduleName} className="border-t border-border">
                              <td className="px-4 py-3 text-sm font-medium text-foreground">{moduleName}</td>
                              {(["view", "create", "edit", "delete"] as const).map((action) => (
                                <td key={action} className="px-4 py-3">
                                  <input type="checkbox" checked={permission[action]} readOnly disabled className="h-4 w-4 rounded border-border bg-card" />
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
              <div className="flex items-center justify-end gap-3 border-t border-border bg-background px-6 py-4">
                <Button variant="ghost" onClick={closeDrawer}>Close</Button>
              </div>
            </>
          ) : null}
        </aside>
      </div>

      <ConfirmationDialog
        open={Boolean(pendingDeleteUser)}
        onCancel={closeDeleteConfirmation}
        onConfirm={() => void handleDeactivateUser(pendingDeleteUser ?? undefined)}
        title="Delete User?"
        cancelLabel="Keep User"
        confirmLabel={isDeleting ? "Deleting..." : "Delete User"}
        confirmDisabled={isDeleting}
        cancelDisabled={isDeleting}
        description={
          <>
            <p>
              Are you sure you want to delete <span className="font-semibold text-foreground">{pendingDeleteUser?.name ?? "this user"}</span>?
            </p>
          </>
        }
      />
    </>
  );
}
