"use client";

import { useEffect, useMemo, useState } from "react";
import { Edit3, Plus, ShieldCheck, UserPlus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { DataTable, DataTableFooter, TableCell, TableRow, type DataTableColumn, type PageSizeOption } from "@/components/ui/table";
import { Tabs } from "@/components/ui/tabs";
import { crmService } from "@/services/crm-service";
import { useAppStore } from "@/store/app-store";
import { PermissionModule, RoleDefinition, RolePermission, User, UserRole } from "@/types";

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

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

type UserSortKey = "name" | "role" | "company" | "email" | "status";
type RoleSortKey = "name" | "description";

export function UsersView() {
  const company = useAppStore((state) => state.selectedCompany);
  const users = useAppStore((state) => crmService.getUsers(state.selectedCompany));
  const roles = useAppStore((state) => crmService.getRoles());
  const createUser = useAppStore((state) => state.createUser);
  const updateUser = useAppStore((state) => state.updateUser);
  const updateRole = useAppStore((state) => state.updateRole);
  const companies = useAppStore((state) => state.companies);
  const [activeTab, setActiveTab] = useState("Users");
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedRoleName, setSelectedRoleName] = useState<UserRole | null>(null);
  const [form, setForm] = useState<CreateUserForm>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [usersPage, setUsersPage] = useState(1);
  const [usersPageSize, setUsersPageSize] = useState<PageSizeOption>(25);
  const [usersSortKey, setUsersSortKey] = useState<UserSortKey>("name");
  const [usersSortDirection, setUsersSortDirection] = useState<"asc" | "desc">("asc");
  const [rolesPage, setRolesPage] = useState(1);
  const [rolesPageSize, setRolesPageSize] = useState<PageSizeOption>(25);
  const [rolesSortKey, setRolesSortKey] = useState<RoleSortKey>("name");
  const [rolesSortDirection, setRolesSortDirection] = useState<"asc" | "desc">("asc");

  const selectedUser = useMemo(() => users.find((user) => user.id === selectedUserId) ?? null, [selectedUserId, users]);
  const selectedRole = useMemo(() => roles.find((role) => role.name === selectedRoleName) ?? null, [roles, selectedRoleName]);
  const sortedUsers = useMemo(() => {
    const direction = usersSortDirection === "asc" ? 1 : -1;
    return [...users].sort((left, right) => String(left[usersSortKey]).localeCompare(String(right[usersSortKey]), undefined, { sensitivity: "base" }) * direction);
  }, [users, usersSortDirection, usersSortKey]);
  const usersEffectivePageSize = usersPageSize === "All" ? Math.max(sortedUsers.length, 1) : usersPageSize;
  const paginatedUsers = sortedUsers.slice((usersPage - 1) * usersEffectivePageSize, usersPage * usersEffectivePageSize);
  const usersTotalPages = Math.max(1, Math.ceil(sortedUsers.length / usersEffectivePageSize));
  const userColumns: DataTableColumn[] = [
    { key: "user", label: "User", sortable: true, sortDirection: usersSortKey === "name" ? usersSortDirection : null, onSort: () => handleUsersSort("name") },
    { key: "role", label: "Role", sortable: true, sortDirection: usersSortKey === "role" ? usersSortDirection : null, onSort: () => handleUsersSort("role") },
    { key: "company", label: "Company", sortable: true, sortDirection: usersSortKey === "company" ? usersSortDirection : null, onSort: () => handleUsersSort("company") },
    { key: "email", label: "Email", sortable: true, sortDirection: usersSortKey === "email" ? usersSortDirection : null, onSort: () => handleUsersSort("email") },
    { key: "status", label: "Status", sortable: true, sortDirection: usersSortKey === "status" ? usersSortDirection : null, onSort: () => handleUsersSort("status") }
  ];
  const sortedRoles = useMemo(() => {
    const direction = rolesSortDirection === "asc" ? 1 : -1;
    return [...roles].sort((left, right) => String(left[rolesSortKey]).localeCompare(String(right[rolesSortKey]), undefined, { sensitivity: "base" }) * direction);
  }, [roles, rolesSortDirection, rolesSortKey]);
  const rolesEffectivePageSize = rolesPageSize === "All" ? Math.max(sortedRoles.length, 1) : rolesPageSize;
  const paginatedRoles = sortedRoles.slice((rolesPage - 1) * rolesEffectivePageSize, rolesPage * rolesEffectivePageSize);
  const rolesTotalPages = Math.max(1, Math.ceil(sortedRoles.length / rolesEffectivePageSize));
  const roleColumns: DataTableColumn[] = [
    { key: "role", label: "Role", sortable: true, sortDirection: rolesSortKey === "name" ? rolesSortDirection : null, onSort: () => handleRolesSort("name") },
    { key: "description", label: "Description", sortable: true, sortDirection: rolesSortKey === "description" ? rolesSortDirection : null, onSort: () => handleRolesSort("description") },
    { key: "actions", label: "Actions" }
  ];

  useEffect(() => {
    if (!createOpen && !selectedUser && !selectedRole) {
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
  }, [createOpen, selectedRole, selectedUser]);

  useEffect(() => {
    setUsersPage((current) => Math.min(current, usersTotalPages));
  }, [usersTotalPages]);

  useEffect(() => {
    setRolesPage((current) => Math.min(current, rolesTotalPages));
  }, [rolesTotalPages]);

  function closeDrawer() {
    setCreateOpen(false);
    setSelectedUserId(null);
    setSelectedRoleName(null);
    setForm(initialForm);
    setErrors({});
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

  function handleCreateUser() {
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const nextId =
      users.reduce((max, user) => {
        const match = user.id.match(/(\d+)$/);
        return Math.max(max, match ? Number(match[1]) : 0);
      }, 0) + 1;

    const userData: User = {
      id: `usr-${nextId}`,
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
      company: form.companyAccess[0],
      companyAccess: form.companyAccess,
      status: form.status === "Active" ? "Online" : "Offline"
    };

    createUser(userData);
    closeDrawer();
  }

  function updatePermission(moduleName: PermissionModule, key: keyof Omit<RolePermission, "module">) {
    if (!selectedRole) {
      return;
    }

    const permissions = selectedRole.permissions.map((permission) =>
      permission.module === moduleName ? { ...permission, [key]: !permission[key] } : permission
    );
    updateRole(selectedRole.name, permissions);
  }

  const drawerOpen = createOpen || Boolean(selectedUser) || Boolean(selectedRole);
  const supportRole = roles.find((role) => role.name === "Support");
  const supportCanDeleteUsers = supportRole?.permissions.find((permission) => permission.module === "Users")?.delete ?? false;
  const isCreateDisabled = Object.keys(validate(form)).length > 0;
  return (
    <>
      <div className="space-y-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">Users</h1>
          <Button onClick={() => setCreateOpen(true)}>
            <UserPlus className="mr-2 h-4 w-4" />
            Create User
          </Button>
        </div>

        <Tabs tabs={["Users", "Roles & Permissions"]} active={activeTab} onChange={setActiveTab} />

        {activeTab === "Users" ? (
          <div className="space-y-4">
            <DataTable columns={userColumns}>
              {paginatedUsers.map((user) => (
                <TableRow key={user.id} className="cursor-pointer" onClick={() => setSelectedUserId(user.id)}>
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
                  <TableCell><Badge>{user.status}</Badge></TableCell>
                </TableRow>
              ))}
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
              {paginatedRoles.map((role) => (
                <TableRow key={role.id}>
                  <TableCell><Badge>{role.name}</Badge></TableCell>
                  <TableCell>{role.description}</TableCell>
                  <TableCell>
                    <Button variant="ghost" onClick={() => setSelectedRoleName(role.name)}>
                      <Edit3 className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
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

      <div
        className={`fixed inset-0 z-50 transition-all duration-300 ${drawerOpen ? "pointer-events-auto bg-slate-950/55 backdrop-blur-sm" : "pointer-events-none bg-transparent"}`}
        onClick={closeDrawer}
      >
        <aside
          className={`absolute inset-y-0 right-0 flex h-full w-full max-w-[480px] flex-col border-l border-border bg-background shadow-2xl transition-transform duration-300 ${drawerOpen ? "translate-x-0" : "translate-x-full"}`}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-start justify-between border-b border-border px-6 py-5">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                {createOpen ? "Create User" : selectedUser ? selectedUser.name : selectedRole?.name}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {createOpen
                  ? "Add a new workspace user and assign role access."
                  : selectedUser
                    ? "Review identity, assigned companies, and access level."
                    : "Edit role permissions across CRM modules."}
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

          {createOpen ? (
            <>
              <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Full Name</label>
                  <Input value={form.name} onChange={(event) => updateForm("name", event.target.value)} placeholder="Full name" />
                  {errors.name ? <p className="text-xs text-rose-500">{errors.name}</p> : null}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Email</label>
                  <Input value={form.email} onChange={(event) => updateForm("email", event.target.value)} placeholder="name@company.com" />
                  {errors.email ? <p className="text-xs text-rose-500">{errors.email}</p> : null}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Password</label>
                  <Input type="password" value={form.password} onChange={(event) => updateForm("password", event.target.value)} placeholder="Optional for now" />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Role</label>
                    <Select value={form.role} onChange={(event) => updateForm("role", event.target.value as UserRole)}>
                      <option>Admin</option>
                      <option>Support</option>
                      <option>Developer</option>
                      <option>Sales</option>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Status</label>
                    <Select value={form.status} onChange={(event) => updateForm("status", event.target.value as "Active" | "Inactive")}>
                      <option>Active</option>
                      <option>Inactive</option>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Company Access</label>
                  <div className="space-y-2 rounded-2xl border border-border bg-card p-2">
                    {companies.map((entry) => (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => toggleCompanyAccess(entry.name)}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-all hover:bg-muted"
                      >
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
                <Button variant="ghost" onClick={closeDrawer}>
                  Cancel
                </Button>
                <Button disabled={isCreateDisabled} onClick={handleCreateUser}>
                  Create User
                </Button>
              </div>
            </>
          ) : selectedUser ? (
            <>
              <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
                <section className="rounded-2xl border border-border bg-card/80 p-5">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-slate-900 text-sm font-semibold text-white dark:bg-white dark:text-slate-900">
                      {initials(selectedUser.name)}
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-foreground">{selectedUser.name}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{selectedUser.email}</p>
                    </div>
                  </div>
                </section>

                <section className="rounded-2xl border border-border bg-card/80 p-5">
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Role</span>
                      <Badge>{selectedUser.role}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Primary Company</span>
                      <Badge>{selectedUser.company}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Status</span>
                      <Badge>{selectedUser.status}</Badge>
                    </div>
                  </div>
                </section>

                <section className="rounded-2xl border border-border bg-card/80 p-5">
                  <p className="text-sm font-medium text-foreground">Companies Assigned</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {selectedUser.companyAccess.map((entry) => (
                      <Badge key={entry}>{entry}</Badge>
                    ))}
                  </div>
                </section>

                <section className="rounded-2xl border border-border bg-card/80 p-5">
                  <p className="text-sm font-medium text-foreground">Access Preview</p>
                  <p className="mt-3 text-sm text-muted-foreground">
                    {selectedUser.role} users {selectedUser.role === "Admin" ? "have full access, including delete actions." : "have limited access. Delete actions remain hidden or disabled."}
                  </p>
                  <div className="mt-4">
                    {selectedUser.role === "Admin" ? (
                      <Button variant="secondary">Delete User</Button>
                    ) : (
                      <Button variant="secondary" disabled>
                        Delete Restricted
                      </Button>
                    )}
                  </div>
                </section>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-border bg-background px-6 py-4">
                <Button variant="ghost" onClick={closeDrawer}>
                  Close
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
                        <tr>
                          {["Module", "View", "Create", "Edit", "Delete"].map((label) => (
                            <th key={label} className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                              {label}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {modulesOrder.map((moduleName) => {
                          const permission = selectedRole.permissions.find((entry) => entry.module === moduleName);
                          if (!permission) {
                            return null;
                          }

                          return (
                            <tr key={moduleName} className="border-t border-border">
                              <td className="px-4 py-3 text-sm font-medium text-foreground">{moduleName}</td>
                              {(["view", "create", "edit", "delete"] as const).map((action) => (
                                <td key={action} className="px-4 py-3">
                                  <label className="inline-flex items-center gap-2 text-sm text-foreground">
                                    <input
                                      type="checkbox"
                                      checked={permission[action]}
                                      onChange={() => updatePermission(moduleName, action)}
                                      disabled={selectedRole.name !== "Admin" && action === "delete"}
                                      className="h-4 w-4 rounded border-border bg-card"
                                    />
                                  </label>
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
                <Button variant="ghost" onClick={closeDrawer}>
                  Close
                </Button>
              </div>
            </>
          ) : null}
        </aside>
      </div>
    </>
  );
}
