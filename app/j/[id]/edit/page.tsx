import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { updateJournal } from "@/app/actions";
import { JournalForm, type JournalFormDefaults } from "@/components/journal-form";
import { prisma } from "@/lib/db";
import { dateInputValue } from "@/lib/journals";
import { nextJournalId } from "@/lib/journals";

type EditJournalPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
};

export async function generateMetadata({
  params,
}: EditJournalPageProps): Promise<Metadata> {
  const { id } = await params;
  return { title: `Edit ${id}` };
}

export default async function EditJournalPage({
  params,
  searchParams,
}: EditJournalPageProps) {
  const { id } = await params;
  const { error } = await searchParams;
  const journal = await prisma.journal.findUnique({
    where: { id },
    include: {
      topics: { include: { tag: true }, orderBy: { tag: { name: "asc" } } },
      importantPages: {
        include: {
          tags: { include: { tag: true }, orderBy: { tag: { name: "asc" } } },
        },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      },
    },
  });

  if (!journal) notFound();
  const allIds = (
    await prisma.journal.findMany({ select: { id: true } })
  ).map(({ id }) => id);
  const idSuggestions = {
    DAILY: nextJournalId(allIds, "DAILY"),
    DATA: nextJournalId(allIds, "DATA"),
    FIELD: nextJournalId(allIds, "FIELD"),
  };

  const defaults: JournalFormDefaults = {
    id: journal.id,
    title: journal.title,
    type: journal.type,
    startDate: dateInputValue(journal.startDate),
    endDate: dateInputValue(journal.endDate),
    status: journal.status,
    physicalLocation: journal.physicalLocation || "",
    description: journal.description || "",
    topics: journal.topics.map(({ tag }) => tag.name).join(", "),
    notes: journal.notes || "",
    pdfScanLink: journal.pdfScanLink || "",
    fileLinks: journal.fileLinks || "",
    importantPages: journal.importantPages.map((page) => ({
      pageNumber: page.pageNumber,
      shortTitle: page.shortTitle,
      description: page.description || "",
      tags: page.tags.map(({ tag }) => tag.name).join(", "),
      publicVisible: page.publicVisible,
    })),
    publicEnabled: journal.publicEnabled,
    publicShowDates: journal.publicShowDates,
    publicShowStatus: journal.publicShowStatus,
    publicShowLocation: journal.publicShowLocation,
    publicShowDescription: journal.publicShowDescription,
    publicShowTopics: journal.publicShowTopics,
    publicShowPages: journal.publicShowPages,
    publicShowNotes: journal.publicShowNotes,
    publicShowFiles: journal.publicShowFiles,
  };

  const action = updateJournal.bind(null, journal.id);

  return (
    <>
      <div className="breadcrumb">
        <Link href="/">Journals</Link>
        <span>/</span>
        <Link href={`/j/${journal.id}`}>{journal.id}</Link>
        <span>/</span>
        <span>Edit</span>
      </div>
      <header className="page-header">
        <p className="eyebrow">Catalog entry</p>
        <h1>Edit {journal.title}</h1>
        <p>Changes appear immediately at the journal’s NFC address.</p>
      </header>
      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}
      <JournalForm
        action={action}
        defaults={defaults}
        idSuggestions={idSuggestions}
        originalId={journal.id}
        submitLabel="Save changes"
      />
    </>
  );
}
