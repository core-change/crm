import { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

const CrmLayout = lazy(() => import("@/layouts/crm-layout").then((module) => ({ default: module.CrmLayout })));
const ActivityPage = lazy(() => import("@/pages/activity-page").then((module) => ({ default: module.ActivityPage })));
const CompaniesPage = lazy(() => import("@/pages/companies-page").then((module) => ({ default: module.CompaniesPage })));
const CommunicationEmailCampaignEditorPage = lazy(() =>
  import("@/pages/communication/email-campaign-editor-page").then((module) => ({
    default: module.CommunicationEmailCampaignEditorPage
  }))
);
const CommunicationEmailCampaignsPage = lazy(() =>
  import("@/pages/communication/email-campaigns-page").then((module) => ({
    default: module.CommunicationEmailCampaignsPage
  }))
);
const CommunicationEmailPage = lazy(() =>
  import("@/pages/communication/email-page").then((module) => ({ default: module.CommunicationEmailPage }))
);
const CommunicationSmsCampaignsPage = lazy(() =>
  import("@/pages/communication/sms-campaigns-page").then((module) => ({
    default: module.CommunicationSmsCampaignsPage
  }))
);
const CustomerCreatePage = lazy(() =>
  import("@/pages/customers/customer-create-page").then((module) => ({ default: module.CustomerCreatePage }))
);
const CustomerDetailPage = lazy(() =>
  import("@/pages/customers/customer-detail-page").then((module) => ({ default: module.CustomerDetailPage }))
);
const CustomerEditPage = lazy(() =>
  import("@/pages/customers/customer-edit-page").then((module) => ({ default: module.CustomerEditPage }))
);
const CustomersPage = lazy(() =>
  import("@/pages/customers/customers-page").then((module) => ({ default: module.CustomersPage }))
);
const DashboardPage = lazy(() => import("@/pages/dashboard-page").then((module) => ({ default: module.DashboardPage })));
const InvoicesPage = lazy(() => import("@/pages/invoices-page").then((module) => ({ default: module.InvoicesPage })));
const LeadsPage = lazy(() => import("@/pages/leads-page").then((module) => ({ default: module.LeadsPage })));
const LoginPage = lazy(() => import("@/pages/login-page").then((module) => ({ default: module.LoginPage })));
const NotFoundPage = lazy(() => import("@/pages/not-found-page").then((module) => ({ default: module.NotFoundPage })));
const ProjectsPage = lazy(() => import("@/pages/projects-page").then((module) => ({ default: module.ProjectsPage })));
const ReportsPage = lazy(() => import("@/pages/reports-page").then((module) => ({ default: module.ReportsPage })));
const SettingsPage = lazy(() => import("@/pages/settings-page").then((module) => ({ default: module.SettingsPage })));
const TasksPage = lazy(() => import("@/pages/tasks-page").then((module) => ({ default: module.TasksPage })));
const TicketsPage = lazy(() => import("@/pages/tickets-page").then((module) => ({ default: module.TicketsPage })));
const UsersPage = lazy(() => import("@/pages/users-page").then((module) => ({ default: module.UsersPage })));

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="min-h-screen bg-background" />}>
        <Routes>
          <Route path="/" element={<LoginPage />} />

          <Route element={<CrmLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/companies" element={<CompaniesPage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/customers/new" element={<CustomerCreatePage />} />
            <Route path="/customers/edit/:id" element={<CustomerEditPage />} />
            <Route path="/customers/:id" element={<CustomerDetailPage />} />
            <Route path="/tickets" element={<TicketsPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/invoices" element={<InvoicesPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/activity" element={<ActivityPage />} />
            <Route path="/communication/email" element={<CommunicationEmailPage />} />
            <Route path="/communication/email-campaigns" element={<CommunicationEmailCampaignsPage />} />
            <Route path="/communication/email-campaigns/edit" element={<CommunicationEmailCampaignEditorPage />} />
            <Route path="/communication/sms-campaigns" element={<CommunicationSmsCampaignsPage />} />
            <Route path="/leads" element={<LeadsPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/users" element={<UsersPage />} />
          </Route>

          <Route path="/home" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
