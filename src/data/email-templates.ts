export type EmailTemplate = {
  id: string;
  name: string;
  subject: string;
  body: string;
};

export const emailTemplates: EmailTemplate[] = [
  {
    id: "lead-welcome-email",
    name: "Lead Welcome Email",
    subject: "Welcome to CoreChange CRM",
    body: "Hi {{customer_name}}, welcome to {{company_name}}. {{assigned_user}} will be your point of contact."
  },
  {
    id: "follow-up-reminder",
    name: "Follow-up Reminder",
    subject: "Just checking in",
    body: "Hi {{customer_name}}, we wanted to follow up on your recent activity with {{company_name}}."
  },
  {
    id: "customer-re-engagement",
    name: "Customer Re-engagement",
    subject: "We would love to reconnect",
    body: "Hi {{customer_name}}, {{assigned_user}} from {{company_name}} is ready to help you get value again."
  }
];

export const templatePreviewVariables: Record<string, string> = {
  customer_name: "John Doe",
  company_name: "CoreChange CRM",
  assigned_user: "Sana Khan"
};

export function renderEmailTemplate(content: string) {
  return content.replace(/\{\{(\w+)\}\}/g, (_, key: string) => templatePreviewVariables[key] ?? `{{${key}}}`);
}
