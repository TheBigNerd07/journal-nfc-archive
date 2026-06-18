import type {
  ImportantPage,
  ImportantPageTag,
  Journal,
  JournalFile,
  JournalTag,
  Tag,
} from "@prisma/client";
import { StatusBadge } from "@/components/status-badge";
import { formatDate, safeExternalUrl } from "@/lib/journals";
import { journalTypeLabel } from "@/lib/journals";

type PublicJournalData = Journal & {
  topics: (JournalTag & { tag: Tag })[];
  importantPages: (ImportantPage & {
    tags: (ImportantPageTag & { tag: Tag })[];
  })[];
  files: JournalFile[];
};

export function PublicJournalView({
  journal,
  preview = false,
}: {
  journal: PublicJournalData;
  preview?: boolean;
}) {
  const pdfUrl = safeExternalUrl(journal.pdfScanLink);
  const fileUrls = (journal.fileLinks || "")
    .split(/\r?\n/)
    .map((value) => safeExternalUrl(value.trim()))
    .filter((value): value is string => Boolean(value));
  const visiblePages = journal.importantPages.filter(
    (page) => page.publicVisible,
  );

  return (
    <article className="public-journal">
      {preview ? (
        <div className="preview-banner">
          Preview mode · only you can see this preview
        </div>
      ) : null}
      <header className="public-journal-header">
        <div className="public-brand">
          <span className="brand-mark">J</span>
          <span>Journal quick view</span>
        </div>
        <div className="journal-heading-meta">
          <span className="journal-id large-id">{journal.id}</span>
          <span className="journal-type-badge">
            {journalTypeLabel(journal.type)}
          </span>
          {journal.publicShowStatus ? (
            <StatusBadge status={journal.status} />
          ) : null}
        </div>
        <h1>{journal.title}</h1>
        {journal.publicShowDates ? (
          <p className="journal-dates">
            {formatDate(journal.startDate)} — {formatDate(journal.endDate)}
          </p>
        ) : null}
      </header>

      {journal.publicShowDescription && journal.description ? (
        <section className="public-section lead-section">
          <p>{journal.description}</p>
        </section>
      ) : null}

      {journal.publicShowLocation && journal.physicalLocation ? (
        <section className="public-quick-fact">
          <span>Physical location</span>
          <strong>{journal.physicalLocation}</strong>
        </section>
      ) : null}

      {journal.publicShowTopics && journal.topics.length ? (
        <section className="public-section">
          <p className="eyebrow">Major topics</p>
          <div className="tag-row">
            {journal.topics.map(({ tag }) => (
              <span className="tag" key={tag.id}>
                {tag.name}
              </span>
            ))}
          </div>
        </section>
      ) : null}

      {journal.publicShowPages && visiblePages.length ? (
        <section className="public-section">
          <p className="eyebrow">Important pages</p>
          <div className="public-page-list">
            {visiblePages.map((page) => (
              <article className="public-page-entry" key={page.id}>
                <div className="page-number">
                  <small>Page</small>
                  <strong>{page.pageNumber}</strong>
                </div>
                <div>
                  <h2>{page.shortTitle}</h2>
                  {page.description ? <p>{page.description}</p> : null}
                  <div className="tag-row">
                    {page.tags.map(({ tag }) => (
                      <span className="tag small-tag" key={tag.id}>
                        {tag.name}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {journal.publicShowNotes && journal.notes ? (
        <section className="public-section">
          <p className="eyebrow">Notes</p>
          <p className="public-notes">{journal.notes}</p>
        </section>
      ) : null}

      {journal.publicShowFiles &&
      (pdfUrl || fileUrls.length || journal.files.length) ? (
        <section className="public-section">
          <p className="eyebrow">Files and scans</p>
          <div className="public-file-list">
            {journal.files.map((file) => (
              <a href={`/media/${file.id}`} key={file.id}>
                {file.originalName} ↗
              </a>
            ))}
            {pdfUrl ? (
              <a href={pdfUrl} rel="noreferrer" target="_blank">
                Open PDF scan ↗
              </a>
            ) : null}
            {fileUrls.map((url, index) => (
              <a href={url} key={url} rel="noreferrer" target="_blank">
                Open linked file {index + 1} ↗
              </a>
            ))}
          </div>
        </section>
      ) : null}

      <footer className="public-journal-footer">
        Shared from Journal NFC Archive
      </footer>
    </article>
  );
}
