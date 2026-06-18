import type { JournalStatus } from "@prisma/client";

export type ImportantPageInput = {
  pageNumber: string;
  shortTitle: string;
  description: string;
  tags: string;
  publicVisible: boolean;
};

export function normalizeJournalId(value: string) {
  return value.trim().toUpperCase();
}

export function validJournalId(value: string) {
  return /^J\d{2,}$/.test(value);
}

export function parseDate(value: FormDataEntryValue | null) {
  if (!value || typeof value !== "string") return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function parseTags(value: FormDataEntryValue | null) {
  if (!value || typeof value !== "string") return [];

  return Array.from(
    new Set(
      value
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    ),
  );
}

export function parseImportantPages(value: FormDataEntryValue | null) {
  if (!value || typeof value !== "string") return [];

  try {
    const pages = JSON.parse(value) as ImportantPageInput[];
    return pages
      .map((page) => ({
        pageNumber: String(page.pageNumber || "").trim(),
        shortTitle: String(page.shortTitle || "").trim(),
        description: String(page.description || "").trim(),
        tags: String(page.tags || "").trim(),
        publicVisible: page.publicVisible !== false,
      }))
      .filter((page) => page.pageNumber && page.shortTitle);
  } catch {
    return [];
  }
}

export function statusLabel(status: JournalStatus) {
  return (
    {
      ACTIVE: "Active",
      COMPLETED: "Completed",
      ARCHIVED: "Archived",
    } satisfies Record<JournalStatus, string>
  )[status];
}

export function formatDate(date: Date | null) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function dateInputValue(date: Date | null | undefined) {
  return date ? date.toISOString().slice(0, 10) : "";
}

export function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function safeExternalUrl(value: string | null | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}
