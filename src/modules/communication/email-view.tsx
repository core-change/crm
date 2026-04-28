"use client";

import { useMemo, useState } from "react";
import {
  Archive,
  CalendarDays,
  Facebook,
  FileInput,
  FolderOpen,
  Forward,
  Globe,
  ImagePlus,
  Inbox,
  Instagram,
  Linkedin,
  Mail,
  MailCheck,
  MailPlus,
  MessageSquareReply,
  Paperclip,
  RefreshCw,
  Reply,
  ReplyAll,
  Search,
  Send,
  Settings2,
  Trash2
} from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Tabs } from "@/components/ui/tabs";
import { cn, formatDate } from "@/lib/utils";

type Folder = "Inbox" | "Sent" | "Draft" | "Archives" | "Trash";
type EmailTag = "customer" | "invoice" | "important" | "Implema BI AB" | "Spearhead Consulting AB" | "FocalPay Sweden AB" | "Core Change AB";

type EmailItem = {
  id: string;
  folder: Folder;
  unread: boolean;
  sender: string;
  email: string;
  subject: string;
  preview: string;
  body: string;
  dateTime: string;
  to: string[];
  labels: EmailTag[];
};

type SignatureForm = {
  name: string;
  business: string;
  telephone1: string;
  email: string;
  bookingLink: string;
  title: string;
  address: string;
  phone2: string;
  website: string;
};

const emails: EmailItem[] = [
  {
    id: "mail-1",
    folder: "Inbox",
    unread: true,
    sender: "Shahid Hazoor",
    email: "shahid@corechange.se",
    subject: "Feedback on the offer",
    preview: "Thanks again for the walkthrough. We have a few final questions before we move ahead...",
    body:
      "Hi Linda!\n\nThank you for the nice meeting yesterday. We reviewed the offer internally and the team feels positive. We would like clarification on onboarding timing and whether invoice reporting can be included in phase one.\n\nIf that looks good from your side, we can book a follow-up this week.\n\nBest regards,\nShahid",
    dateTime: "2026-04-13T09:15:00.000Z",
    to: ["linda@corechange.se"],
    labels: ["customer", "important", "Implema BI AB"]
  },
  {
    id: "mail-2",
    folder: "Inbox",
    unread: false,
    sender: "Pita",
    email: "hello@pita.se",
    subject: "Ask about invoicing",
    preview: "Could you send over the latest invoice setup and outline how VAT appears in the PDF export?",
    body:
      "Hi!\n\nCould you please send over the latest invoice setup and explain how VAT appears in the PDF export? We are preparing for our finance review and want to make sure the process is aligned.\n\nThanks,\nPita",
    dateTime: "2026-04-12T14:40:00.000Z",
    to: ["linda@corechange.se"],
    labels: ["invoice", "Spearhead Consulting AB"]
  },
  {
    id: "mail-3",
    folder: "Sent",
    unread: false,
    sender: "Linda",
    email: "linda@corechange.se",
    subject: "Proposal follow-up",
    preview: "Sharing the updated proposal and next-step timeline from our side.",
    body:
      "Hi team,\n\nSharing the updated proposal and the revised timeline from our side. Let me know if you want this turned into a phased rollout.\n\nBest,\nShahid",
    dateTime: "2026-04-11T10:20:00.000Z",
    to: ["ida@polarmetrics.se"],
    labels: ["customer", "FocalPay Sweden AB"]
  },
  {
    id: "mail-4",
    folder: "Sent",
    unread: false,
    sender: "Linda",
    email: "linda@corechange.se",
    subject: "Meeting recap and action items",
    preview: "Summarizing the workshop decisions and the activities we agreed on for next week.",
    body:
      "Hi everyone,\n\nThanks for the workshop today. Below is a short recap and the activities we agreed on for next week.\n\nRegards,\nShahid",
    dateTime: "2026-04-10T16:10:00.000Z",
    to: ["emma@northwindlabs.com"],
    labels: ["customer", "Core Change AB"]
  }
];

const folderCards: Array<{ folder: Folder; icon: typeof Inbox }> = [
  { folder: "Inbox", icon: Inbox },
  { folder: "Sent", icon: Send },
  { folder: "Draft", icon: MailPlus },
  { folder: "Archives", icon: Archive },
  { folder: "Trash", icon: Trash2 }
];

const signatureDefaults: SignatureForm = {
  name: "Linda",
  business: "Easy Way Out",
  telephone1: "000-111 22 33",
  email: "linda@corechange.se",
  bookingLink: "https://possumsystem.com",
  title: "CoreChange AB",
  address: "Nellickevagen 26, 412 63 Gothenburg",
  phone2: "000-5000 100",
  website: "corechange.se"
};

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function EmailView() {
  const [activeFolder, setActiveFolder] = useState<Folder>("Inbox");
  const [search, setSearch] = useState("");
  const [selectedEmailId, setSelectedEmailId] = useState<string>("mail-1");
  const [replyText, setReplyText] = useState("");
  const [replyTrack, setReplyTrack] = useState(true);
  const [composeOpen, setComposeOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState("Connection");
  const [composeTrack, setComposeTrack] = useState(true);
  const [composeTo, setComposeTo] = useState("");
  const [composeCc, setComposeCc] = useState("");
  const [composeSubject, setComposeSubject] = useState("");
  const [composeMessage, setComposeMessage] = useState("");
  const [autoSync, setAutoSync] = useState(true);
  const [desktopNotifications, setDesktopNotifications] = useState(true);
  const [trackByDefault, setTrackByDefault] = useState(true);
  const [signature, setSignature] = useState<SignatureForm>(signatureDefaults);

  const folderCounts = useMemo(
    () =>
      folderCards.map(({ folder }) => ({
        folder,
        total: emails.filter((email) => email.folder === folder).length,
        unread: emails.filter((email) => email.folder === folder && email.unread).length
      })),
    []
  );

  const filteredEmails = useMemo(() => {
    const searchValue = search.trim().toLowerCase();
    return emails.filter((email) => {
      const matchesFolder = email.folder === activeFolder;
      const matchesSearch =
        !searchValue ||
        `${email.sender} ${email.subject} ${email.preview} ${email.email}`.toLowerCase().includes(searchValue);
      return matchesFolder && matchesSearch;
    });
  }, [activeFolder, search]);

  const selectedEmail =
    filteredEmails.find((email) => email.id === selectedEmailId) ??
    emails.find((email) => email.id === selectedEmailId) ??
    filteredEmails[0] ??
    emails[0];

  function updateSignature<K extends keyof SignatureForm>(key: K, value: SignatureForm[K]) {
    setSignature((current) => ({ ...current, [key]: value }));
  }

  function resetCompose() {
    setComposeOpen(false);
    setComposeTrack(true);
    setComposeTo("");
    setComposeCc("");
    setComposeSubject("");
    setComposeMessage("");
  }

  const actions = (
    <>
      <Button variant="secondary">
        <RefreshCw className="mr-2 h-4 w-4" />
        Synchronize
      </Button>
      <Button variant="secondary" onClick={() => setSettingsOpen(true)}>
        <Settings2 className="mr-2 h-4 w-4" />
        Settings
      </Button>
      <Button onClick={() => setComposeOpen(true)}>
        <MailPlus className="mr-2 h-4 w-4" />
        New Email
      </Button>
    </>
  );

  return (
    <>
      <PageShell title="Email" actions={actions}>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {folderCards.map(({ folder, icon: Icon }) => {
            const stats = folderCounts.find((item) => item.folder === folder);
            const active = activeFolder === folder;
            return (
              <Card
                key={folder}
                className={cn(
                  "cursor-pointer p-4 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:hover:border-slate-700",
                  active && "border-slate-900 shadow-md dark:border-white"
                )}
                onClick={() => setActiveFolder(folder)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="rounded-2xl bg-muted p-3">
                    <Icon className="h-5 w-5 text-foreground" />
                  </div>
                  {folder === "Inbox" && stats?.unread ? (
                    <Badge>{`${stats.unread} unread`}</Badge>
                  ) : null}
                </div>
                <p className="mt-4 text-sm font-semibold text-foreground">{folder}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {stats?.total ?? 0} {folder === "Inbox" ? "emails" : "items"}
                </p>
              </Card>
            );
          })}
        </div>

        <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)_320px]">
          <Card className="flex min-h-[720px] flex-col p-0">
            <div className="border-b border-border p-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search email..."
                  className="pl-9"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              <div className="space-y-2">
                {filteredEmails.length ? (
                  filteredEmails.map((email) => (
                    <button
                      key={email.id}
                      type="button"
                      onClick={() => setSelectedEmailId(email.id)}
                      className={cn(
                        "w-full rounded-2xl border border-border p-4 text-left transition-all hover:border-slate-300 hover:bg-muted/50 dark:hover:border-slate-700",
                        selectedEmail?.id === email.id && "border-slate-900 bg-muted/50 dark:border-white"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-slate-900 text-xs font-semibold text-white dark:bg-white dark:text-slate-900">
                          {initials(email.sender)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="truncate text-sm font-semibold text-foreground">{email.sender}</p>
                            {email.unread ? <span className="mt-1 h-2 w-2 rounded-full bg-rose-500" /> : null}
                          </div>
                          <p className="mt-1 truncate text-sm text-muted-foreground">{email.subject}</p>
                          <p className="mt-1 truncate text-xs text-muted-foreground">{email.preview}</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {email.labels.map((label) => (
                              <Badge key={`${email.id}-${label}`}>{label}</Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-border bg-muted/30 px-4 py-10 text-center text-sm text-muted-foreground">
                    No emails found
                  </div>
                )}
              </div>
            </div>
          </Card>

          <Card className="flex min-h-[720px] flex-col p-0">
            <div className="border-b border-border px-6 py-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">{selectedEmail.subject}</h2>
                  <div className="mt-3 space-y-1">
                    <p className="text-sm font-medium text-foreground">
                      {selectedEmail.sender} <span className="font-normal text-muted-foreground">&lt;{selectedEmail.email}&gt;</span>
                    </p>
                    <p className="text-xs text-muted-foreground">{formatDate(selectedEmail.dateTime)} at {new Date(selectedEmail.dateTime).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedEmail.labels.map((label) => (
                    <Badge key={`header-${label}`}>{label}</Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              <div className="whitespace-pre-line text-sm leading-7 text-foreground">{selectedEmail.body}</div>
            </div>

            <div className="border-t border-border px-6 py-5">
              <div className="space-y-4">
                <textarea
                  value={replyText}
                  onChange={(event) => setReplyText(event.target.value)}
                  rows={5}
                  placeholder="Write your answer..."
                  className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-slate-300 focus:ring-2 focus:ring-slate-200 dark:focus:border-slate-600 dark:focus:ring-slate-800"
                />
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button variant="secondary">
                      <Paperclip className="mr-2 h-4 w-4" />
                      Attach file
                    </Button>
                    <Button variant="secondary">
                      <ImagePlus className="mr-2 h-4 w-4" />
                      Insert image
                    </Button>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                      <input
                        type="checkbox"
                        checked={replyTrack}
                        onChange={() => setReplyTrack((value) => !value)}
                        className="h-4 w-4 rounded border-border"
                      />
                      Track email
                    </label>
                    <Button>
                      <Send className="mr-2 h-4 w-4" />
                      Send reply
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="min-h-[720px] p-0">
            <div className="space-y-5 p-5">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Information</h3>
                <div className="mt-4 space-y-3 rounded-2xl bg-muted p-4">
                  <div className="flex items-center justify-between gap-4 text-sm">
                    <span className="text-muted-foreground">From</span>
                    <span className="text-right text-foreground">{selectedEmail.email}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4 text-sm">
                    <span className="text-muted-foreground">To</span>
                    <span className="text-right text-foreground">{selectedEmail.to.join(", ")}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4 text-sm">
                    <span className="text-muted-foreground">Date</span>
                    <span className="text-right text-foreground">{formatDate(selectedEmail.dateTime)}</span>
                  </div>
                  <div>
                    <p className="mb-2 text-sm text-muted-foreground">Labels</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedEmail.labels.map((label) => (
                        <Badge key={`info-${label}`}>{label}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-foreground">Actions</h3>
                <div className="mt-4 grid gap-2">
                  <Button variant="secondary" className="justify-start">
                    <Reply className="mr-2 h-4 w-4" />
                    Reply
                  </Button>
                  <Button variant="secondary" className="justify-start">
                    <ReplyAll className="mr-2 h-4 w-4" />
                    Reply all
                  </Button>
                  <Button variant="secondary" className="justify-start">
                    <Forward className="mr-2 h-4 w-4" />
                    Forward
                  </Button>
                  <Button variant="secondary" className="justify-start">
                    <FolderOpen className="mr-2 h-4 w-4" />
                    File
                  </Button>
                  <Button variant="secondary" className="justify-start border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-500/20 dark:text-rose-300 dark:hover:bg-rose-500/10">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Remove
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </PageShell>

      <Modal open={composeOpen} title="New Email" onClose={resetCompose}>
        <div className="space-y-4">
          <Input value={composeTo} onChange={(event) => setComposeTo(event.target.value)} placeholder="To" />
          <Input value={composeCc} onChange={(event) => setComposeCc(event.target.value)} placeholder="CC (optional)" />
          <Input value={composeSubject} onChange={(event) => setComposeSubject(event.target.value)} placeholder="Subject" />
          <textarea
            value={composeMessage}
            onChange={(event) => setComposeMessage(event.target.value)}
            rows={8}
            placeholder="Message"
            className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-slate-300 focus:ring-2 focus:ring-slate-200 dark:focus:border-slate-600 dark:focus:ring-slate-800"
          />
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary">
                <Paperclip className="mr-2 h-4 w-4" />
                Attach file
              </Button>
              <Button variant="secondary">
                <ImagePlus className="mr-2 h-4 w-4" />
                Insert image
              </Button>
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <input
                type="checkbox"
                checked={composeTrack}
                onChange={() => setComposeTrack((value) => !value)}
                className="h-4 w-4 rounded border-border"
              />
              Track email
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={resetCompose}>Cancel</Button>
            <Button onClick={resetCompose}>
              <Send className="mr-2 h-4 w-4" />
              Send
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={settingsOpen} title="Email Settings" onClose={() => setSettingsOpen(false)}>
        <div className="space-y-5">
          <Tabs tabs={["Connection", "Signature"]} active={settingsTab} onChange={setSettingsTab} />

          {settingsTab === "Connection" ? (
            <div className="space-y-4">
              <Card className="rounded-2xl bg-muted/40 p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Microsoft Exchange</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Connect your Microsoft Exchange account to sync email
                    </p>
                  </div>
                  <Button>
                    <MailCheck className="mr-2 h-4 w-4" />
                    Connect Microsoft Exchange
                  </Button>
                </div>
              </Card>

              <div className="space-y-3">
                {[
                  ["Automatic synchronization", autoSync, setAutoSync],
                  ["Desktop notifications", desktopNotifications, setDesktopNotifications],
                  ["Track email by default", trackByDefault, setTrackByDefault]
                ].map(([label, value, setter]) => (
                  <label
                    key={label as string}
                    className="flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3"
                  >
                    <span className="text-sm text-foreground">{label as string}</span>
                    <input
                      type="checkbox"
                      checked={value as boolean}
                      onChange={() => (setter as React.Dispatch<React.SetStateAction<boolean>>)((current) => !current)}
                      className="h-4 w-4 rounded border-border"
                    />
                  </label>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-4">
                  <Input value={signature.name} onChange={(event) => updateSignature("name", event.target.value)} placeholder="Name" />
                  <Input value={signature.business} onChange={(event) => updateSignature("business", event.target.value)} placeholder="Business" />
                  <Input value={signature.telephone1} onChange={(event) => updateSignature("telephone1", event.target.value)} placeholder="Telephone 1" />
                  <Input value={signature.email} onChange={(event) => updateSignature("email", event.target.value)} placeholder="Email" />
                  <Input value={signature.bookingLink} onChange={(event) => updateSignature("bookingLink", event.target.value)} placeholder="Booking link" />
                </div>
                <div className="space-y-4">
                  <Input value={signature.title} onChange={(event) => updateSignature("title", event.target.value)} placeholder="Title" />
                  <Input value={signature.address} onChange={(event) => updateSignature("address", event.target.value)} placeholder="Address" />
                  <Input value={signature.phone2} onChange={(event) => updateSignature("phone2", event.target.value)} placeholder="Phone 2" />
                  <Input value={signature.website} onChange={(event) => updateSignature("website", event.target.value)} placeholder="Website" />
                  <Select value="Microsoft Exchange" disabled>
                    <option>Microsoft Exchange</option>
                  </Select>
                </div>
              </div>

              <Card className="p-5">
                <p className="mb-4 text-sm font-semibold text-foreground">Signature Preview</p>
                <div className="flex flex-col gap-4 rounded-2xl bg-muted/40 p-5 md:flex-row">
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-border bg-slate-900 text-lg font-semibold text-white dark:bg-white dark:text-slate-900">
                    {initials(signature.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <a href={`mailto:${signature.email}`} className="text-lg font-semibold text-sky-600 hover:underline dark:text-sky-300">
                      {signature.name}
                    </a>
                    <p className="mt-1 text-sm font-medium text-foreground">{signature.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{signature.business}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{signature.address}</p>

                    <div className="mt-4 grid gap-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <MessageSquareReply className="h-4 w-4" />
                        <span>{signature.telephone1}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MessageSquareReply className="h-4 w-4" />
                        <span>{signature.phone2}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        <a href={`mailto:${signature.email}`} className="hover:underline">{signature.email}</a>
                      </div>
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4" />
                        <a href={`https://${signature.website}`} className="hover:underline">{signature.website}</a>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {[Facebook, Linkedin, Instagram].map((Icon, index) => (
                        <span
                          key={index}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground"
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                      ))}
                    </div>

                    <Button className="mt-5">
                      <CalendarDays className="mr-2 h-4 w-4" />
                      Book a meeting with me here
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}

