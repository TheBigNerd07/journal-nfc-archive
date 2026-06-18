"use server";

import type { JournalStatus, JournalType } from "@prisma/client";
import { randomBytes } from "node:crypto";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import {
  normalizeJournalId,
  parseDate,
  parseImportantPages,
  parseTags,
  validJournalId,
} from "@/lib/journals";

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function optionalText(formData: FormData, key: string) {
  return text(formData, key) || null;
}

function statusValue(value: string): JournalStatus {
  return ["ACTIVE", "COMPLETED", "ARCHIVED"].includes(value)
    ? (value as JournalStatus)
    : "ACTIVE";
}

function typeValue(value: string): JournalType {
  return value === "FIELD" ? "FIELD" : "STANDARD";
}

function checked(formData: FormData, key: string) {
  return formData.get(key) === "on";
}

function tagConnections(names: string[]) {
  return names.map((name) => ({
    tag: {
      connectOrCreate: {
        where: { name },
        create: { name },
      },
    },
  }));
}

function importantPageCreates(formData: FormData) {
  return parseImportantPages(formData.get("importantPages")).map((page, index) => ({
    sortOrder: index,
    pageNumber: page.pageNumber,
    shortTitle: page.shortTitle,
    description: page.description || null,
    publicVisible: page.publicVisible,
    tags: {
      create: tagConnections(parseTags(page.tags)),
    },
  }));
}

function journalData(formData: FormData) {
  const title = text(formData, "title");
  if (!title) throw new Error("A title is required.");

  return {
    title,
    type: typeValue(text(formData, "type")),
    startDate: parseDate(formData.get("startDate")),
    endDate: parseDate(formData.get("endDate")),
    status: statusValue(text(formData, "status")),
    physicalLocation: optionalText(formData, "physicalLocation"),
    description: optionalText(formData, "description"),
    notes: optionalText(formData, "notes"),
    pdfScanLink: optionalText(formData, "pdfScanLink"),
    fileLinks: optionalText(formData, "fileLinks"),
    publicEnabled: checked(formData, "publicEnabled"),
    publicShowDates: checked(formData, "publicShowDates"),
    publicShowStatus: checked(formData, "publicShowStatus"),
    publicShowLocation: checked(formData, "publicShowLocation"),
    publicShowDescription: checked(formData, "publicShowDescription"),
    publicShowTopics: checked(formData, "publicShowTopics"),
    publicShowPages: checked(formData, "publicShowPages"),
    publicShowNotes: checked(formData, "publicShowNotes"),
    publicShowFiles: checked(formData, "publicShowFiles"),
  };
}

function errorRedirect(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

export async function createJournal(formData: FormData) {
  const id = normalizeJournalId(text(formData, "id"));

  if (!validJournalId(id)) {
    errorRedirect(
      "/journals/new",
      "Journal ID must start with J and contain at least two digits, such as J01.",
    );
  }

  try {
    await prisma.journal.create({
      data: {
        id,
        publicSlug: randomBytes(16).toString("hex"),
        ...journalData(formData),
        topics: {
          create: tagConnections(parseTags(formData.get("topics"))),
        },
        importantPages: {
          create: importantPageCreates(formData),
        },
      },
    });
  } catch (error) {
    const message =
      typeof error === "object" &&
      error &&
      "code" in error &&
      error.code === "P2002"
        ? `Journal ${id} already exists.`
        : error instanceof Error
          ? error.message
          : "Could not create the journal.";
    errorRedirect("/journals/new", message);
  }

  revalidatePath("/");
  revalidatePath("/search");
  redirect(`/j/${id}`);
}

export async function updateJournal(currentId: string, formData: FormData) {
  const id = normalizeJournalId(text(formData, "id"));

  if (!validJournalId(id)) {
    errorRedirect(
      `/j/${currentId}/edit`,
      "Journal ID must start with J and contain at least two digits, such as J01.",
    );
  }

  try {
    await prisma.$transaction(async (tx) => {
      if (id !== currentId) {
        await tx.journal.update({
          where: { id: currentId },
          data: { id },
        });
      }

      await tx.journalTag.deleteMany({ where: { journalId: id } });
      await tx.importantPage.deleteMany({ where: { journalId: id } });

      await tx.journal.update({
        where: { id },
        data: {
          ...journalData(formData),
          topics: {
            create: tagConnections(parseTags(formData.get("topics"))),
          },
          importantPages: {
            create: importantPageCreates(formData),
          },
        },
      });
    });
  } catch (error) {
    const message =
      typeof error === "object" &&
      error &&
      "code" in error &&
      error.code === "P2002"
        ? `Journal ${id} already exists.`
        : error instanceof Error
          ? error.message
          : "Could not update the journal.";
    errorRedirect(`/j/${currentId}/edit`, message);
  }

  revalidatePath("/");
  revalidatePath("/search");
  revalidatePath(`/j/${currentId}`);
  revalidatePath(`/j/${id}`);
  redirect(`/j/${id}`);
}

export async function deleteJournal(id: string) {
  await prisma.journal.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/search");
  redirect("/");
}

export async function regeneratePublicLink(id: string) {
  await prisma.journal.update({
    where: { id },
    data: {
      publicEnabled: true,
      publicSlug: randomBytes(16).toString("hex"),
    },
  });
  revalidatePath(`/j/${id}`);
  revalidatePath(`/j/${id}/edit`);
  redirect(`/j/${id}`);
}

export async function revokePublicLink(id: string) {
  await prisma.journal.update({
    where: { id },
    data: { publicEnabled: false },
  });
  revalidatePath(`/j/${id}`);
  revalidatePath(`/j/${id}/edit`);
  redirect(`/j/${id}`);
}

export async function addImportantPage(id: string, formData: FormData) {
  const pageNumber = text(formData, "pageNumber");
  const shortTitle = text(formData, "shortTitle");
  if (!pageNumber || !shortTitle) return;
  const count = await prisma.importantPage.count({ where: { journalId: id } });
  await prisma.importantPage.create({
    data: {
      journalId: id,
      pageNumber,
      shortTitle,
      description: optionalText(formData, "description"),
      publicVisible: checked(formData, "publicVisible"),
      sortOrder: count,
    },
  });
  revalidatePath(`/j/${id}`);
  const journal = await prisma.journal.findUnique({
    where: { id },
    select: { publicSlug: true },
  });
  if (journal) revalidatePath(`/nfc/${journal.publicSlug}`);
}

export async function deleteJournalFile(fileId: string, journalId: string) {
  const file = await prisma.journalFile.delete({ where: { id: fileId } });
  const uploadRoot =
    process.env.UPLOAD_DIR || path.join(process.cwd(), "data", "uploads");
  await unlink(path.join(uploadRoot, file.storedName)).catch(() => undefined);
  revalidatePath(`/j/${journalId}`);
}
