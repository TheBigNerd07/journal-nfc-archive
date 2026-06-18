import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  addImportantPage,
  deleteJournal,
  deleteJournalFile,
  disablePublicView,
  replaceExposedNfcToken,
} from "@/app/actions";
import { DeleteJournalButton } from "@/components/delete-journal-button";
import { NfcTools } from "@/components/nfc-tools";
import { PhotoUploader } from "@/components/photo-uploader";
import { PublicLinkControls } from "@/components/public-link-controls";
import { QuickPageForm } from "@/components/quick-page-form";
import { StatusBadge } from "@/components/status-badge";
import { prisma } from "@/lib/db";
import {
  formatDate,
  formatDateTime,
  journalTypeLabel,
  safeExternalUrl,
} from "@/lib/journals";
import { APP_VERSION } from "@/lib/version";

type JournalPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: JournalPageProps): Promise<Metadata> {
  const { id } = await params;
  const journal = await prisma.journal.findUnique({
    where: { id: id.toUpperCase() },
    select: { title: true },
  });
  return { title: journal ? `${id.toUpperCase()} ${journal.title}` : id };
}

export default async function JournalPage({ params }: JournalPageProps) {
  const { id } = await params;
  const journal = await prisma.journal.findUnique({
    where: { id: id.toUpperCase() },
    include: {
      topics: { include: { tag: true }, orderBy: { tag: { name: "asc" } } },
      importantPages: {
        include: {
          tags: { include: { tag: true }, orderBy: { tag: { name: "asc" } } },
        },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      },
      files: { orderBy: { createdAt: "desc" } },
      publicAccesses: {
        orderBy: { createdAt: "desc" },
        take: 8,
      },
      _count: { select: { publicAccesses: true } },
    },
  });

  if (!journal) notFound();

  const pdfUrl = safeExternalUrl(journal.pdfScanLink);
  const fileUrls = (journal.fileLinks || "")
    .split(/\r?\n/)
    .map((value) => safeExternalUrl(value.trim()))
    .filter((value): value is string => Boolean(value));
  const deleteAction = deleteJournal.bind(null, journal.id);
  const addPageAction = addImportantPage.bind(null, journal.id);
  const replaceTokenAction = replaceExposedNfcToken.bind(null, journal.id);
  const disablePublicViewAction = disablePublicView.bind(null, journal.id);

  return (
    <>
      <div className="breadcrumb">
        <Link href="/">Journals</Link>
        <span>/</span>
        <span>{journal.id}</span>
      </div>

      <header className="journal-header">
        <div>
          <div className="journal-heading-meta">
            <span className="journal-id large-id">{journal.id}</span>
            {journal.publicEnabled ? (
              <span className="public-enabled-badge">Public NFC enabled</span>
            ) : null}
            <StatusBadge status={journal.status} />
          </div>
          <h1>{journal.title}</h1>
          <p className="journal-dates">
            {formatDate(journal.startDate)} — {formatDate(journal.endDate)}
          </p>
        </div>
        <Link className="button secondary" href={`/j/${journal.id}/edit`}>
          Edit journal
        </Link>
      </header>

      <NfcTools
        publicEnabled={journal.publicEnabled}
        publicSlug={journal.publicSlug}
      />

      <div className="detail-layout">
        <div className="detail-main">
          <section className="detail-section">
            <p className="eyebrow">About this journal</p>
            <h2>Description</h2>
            <p className={journal.description ? "prose" : "muted"}>
              {journal.description || "No description has been added."}
            </p>
          </section>

          <section className="detail-section">
            <div className="section-heading compact-heading">
              <div>
                <p className="eyebrow">Physical index</p>
                <h2>Important pages</h2>
              </div>
              <span>{journal.importantPages.length} entries</span>
            </div>
            <QuickPageForm action={addPageAction} />
            {journal.importantPages.length ? (
              <div className="page-index">
                {journal.importantPages.map((page) => (
                  <article className="page-entry" key={page.id}>
                    <div className="page-number">
                      <small>Page</small>
                      <strong>{page.pageNumber}</strong>
                    </div>
                    <div>
                      <h3>{page.shortTitle}</h3>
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
            ) : (
              <p className="muted">No important pages have been indexed.</p>
            )}
          </section>

          {journal.notes ? (
            <section className="detail-section">
              <p className="eyebrow">Archive notes</p>
              <h2>Notes</h2>
              <p className="prose preserve-lines">{journal.notes}</p>
            </section>
          ) : null}
        </div>

        <aside className="detail-sidebar">
          <section>
            <h2>Catalog details</h2>
            <dl className="metadata-list">
              <div>
                <dt>Type</dt>
                <dd>{journalTypeLabel(journal.type)}</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{journal.physicalLocation || "Not set"}</dd>
              </div>
              <div>
                <dt>Created</dt>
                <dd>{formatDate(journal.createdAt)}</dd>
              </div>
              <div>
                <dt>Last updated</dt>
                <dd>{formatDate(journal.updatedAt)}</dd>
              </div>
            </dl>
          </section>

          <section>
            <h2>Major topics</h2>
            {journal.topics.length ? (
              <div className="tag-row">
                {journal.topics.map(({ tag }) => (
                  <span className="tag" key={tag.id}>
                    {tag.name}
                  </span>
                ))}
              </div>
            ) : (
              <p className="muted">No topics added.</p>
            )}
          </section>

          {pdfUrl || fileUrls.length ? (
            <section>
              <h2>Files and scans</h2>
              <div className="file-list">
                {pdfUrl ? (
                  <a href={pdfUrl} rel="noreferrer" target="_blank">
                    <span>PDF</span>
                    Open journal scan ↗
                  </a>
                ) : null}
                {fileUrls.map((url, index) => (
                  <a href={url} key={url} rel="noreferrer" target="_blank">
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    Open linked file ↗
                  </a>
                ))}
              </div>
            </section>
          ) : null}
          <section>
            <h2>Uploaded files</h2>
            <PhotoUploader journalId={journal.id} />
            {journal.files.length ? (
              <div className="uploaded-file-list">
                {journal.files.map((file) => (
                  <div key={file.id}>
                    <a href={`/media/${file.id}`} target="_blank">
                      {file.originalName}
                    </a>
                    <form
                      action={deleteJournalFile.bind(
                        null,
                        file.id,
                        journal.id,
                      )}
                    >
                      <button className="text-button danger" type="submit">
                        Delete
                      </button>
                    </form>
                  </div>
                ))}
              </div>
            ) : (
              <p className="muted">No local uploads.</p>
            )}
          </section>
        </aside>
      </div>

      <section className="public-management">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Deployment safeguard</p>
            <h2>Public NFC access</h2>
          </div>
          <span className={journal.publicEnabled ? "public-on" : "public-off"}>
            {journal.publicEnabled ? "Enabled" : "Disabled"}
          </span>
        </div>
        <p>
          The NFC URL is permanent. When public access is enabled it exposes
          only the fields selected in the journal editor; when disabled it
          requires sign-in and opens the full archive entry.
        </p>
        <PublicLinkControls
          enabled={journal.publicEnabled}
          previewHref={`/nfc-preview/${journal.id}`}
          replaceTokenAction={replaceTokenAction}
          disableAction={disablePublicViewAction}
        />
        <div className="access-log">
          <div>
            <strong>{journal._count.publicAccesses}</strong>
            <span>Total public opens</span>
          </div>
          <div className="access-events">
            {journal.publicAccesses.length ? (
              journal.publicAccesses.map((access) => (
                <span key={access.id}>
                  {formatDateTime(access.createdAt)}
                  {access.userAgent?.includes("iPhone") ? " · iPhone" : ""}
                </span>
              ))
            ) : (
              <span>No public opens recorded yet.</span>
            )}
          </div>
        </div>
        <small className="version-note">Application version {APP_VERSION}</small>
      </section>

      <section className="danger-zone">
        <div>
          <h2>Delete this journal</h2>
          <p>This removes the catalog entry and its important-page index.</p>
        </div>
        <DeleteJournalButton action={deleteAction} title={journal.title} />
      </section>
    </>
  );
}
