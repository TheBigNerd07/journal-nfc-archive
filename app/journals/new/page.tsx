import type { Metadata } from "next";
import Link from "next/link";
import { createJournal } from "@/app/actions";
import { JournalForm, type JournalFormDefaults } from "@/components/journal-form";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Add journal",
};

type NewJournalPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function NewJournalPage({
  searchParams,
}: NewJournalPageProps) {
  const { error } = await searchParams;
  const journalIds = await prisma.journal.findMany({ select: { id: true } });
  const highestId = journalIds.reduce((highest, journal) => {
    const match = /^J(\d+)$/.exec(journal.id);
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 0);
  const suggestedId = `J${String(highestId + 1).padStart(2, "0")}`;
  const defaults: JournalFormDefaults = {
    id: suggestedId,
    title: "",
    type: "STANDARD",
    startDate: "",
    endDate: "",
    status: "ACTIVE",
    physicalLocation: "",
    description: "",
    topics: "",
    notes: "",
    pdfScanLink: "",
    fileLinks: "",
    importantPages: [],
    publicEnabled: false,
    publicShowDates: true,
    publicShowStatus: true,
    publicShowLocation: false,
    publicShowDescription: true,
    publicShowTopics: true,
    publicShowPages: true,
    publicShowNotes: false,
    publicShowFiles: false,
  };

  return (
    <>
      <div className="breadcrumb">
        <Link href="/">Journals</Link>
        <span>/</span>
        <span>New journal</span>
      </div>
      <header className="page-header">
        <p className="eyebrow">New catalog entry</p>
        <h1>Add a journal</h1>
        <p>Record the physical journal before writing its URL to an NFC tag.</p>
      </header>
      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}
      <JournalForm
        action={createJournal}
        defaults={defaults}
        submitLabel="Create journal"
      />
    </>
  );
}
