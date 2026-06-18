"use client";

import { useEffect, useRef, useState } from "react";
import type { JournalType } from "@prisma/client";
import type { ImportantPageInput } from "@/lib/journals";
import { journalTypeDetails } from "@/lib/journals";

export type JournalFormDefaults = {
  id: string;
  title: string;
  type: JournalType;
  startDate: string;
  endDate: string;
  status: "ACTIVE" | "COMPLETED" | "ARCHIVED";
  physicalLocation: string;
  description: string;
  topics: string;
  notes: string;
  pdfScanLink: string;
  fileLinks: string;
  importantPages: ImportantPageInput[];
  publicEnabled: boolean;
  publicShowDates: boolean;
  publicShowStatus: boolean;
  publicShowLocation: boolean;
  publicShowDescription: boolean;
  publicShowTopics: boolean;
  publicShowPages: boolean;
  publicShowNotes: boolean;
  publicShowFiles: boolean;
};

const emptyPage: ImportantPageInput = {
  pageNumber: "",
  shortTitle: "",
  description: "",
  tags: "",
  publicVisible: true,
};

export function JournalForm({
  action,
  defaults,
  submitLabel,
  originalId,
  idSuggestions,
}: {
  action: (formData: FormData) => void | Promise<void>;
  defaults: JournalFormDefaults;
  submitLabel: string;
  originalId?: string;
  idSuggestions: Record<JournalType, string>;
}) {
  const [pages, setPages] = useState<ImportantPageInput[]>(
    defaults.importantPages,
  );
  const [journalId, setJournalId] = useState(defaults.id);
  const [journalType, setJournalType] = useState<JournalType>(defaults.type);
  const [sensitiveExposure, setSensitiveExposure] = useState(
    defaults.publicShowLocation ||
      defaults.publicShowNotes ||
      defaults.publicShowFiles,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const draftKey = `journal-draft:${originalId || "new"}`;
  const [savedDraft, setSavedDraft] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] = useState("Drafts save on this device");
  const [previewData, setPreviewData] = useState<Record<
    string,
    string | boolean
  > | null>(null);
  const idChanged = Boolean(
    originalId && journalId.trim().toUpperCase() !== originalId,
  );

  useEffect(() => {
    setSavedDraft(window.localStorage.getItem(draftKey));
  }, [draftKey]);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    let timer: number | undefined;

    const saveDraft = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const values = Object.fromEntries(new FormData(form).entries());
        const draft = JSON.stringify({
          values,
          pages,
          savedAt: new Date().toISOString(),
        });
        window.localStorage.setItem(draftKey, draft);
        setDraftStatus("Draft saved on this device");
      }, 450);
    };

    form.addEventListener("input", saveDraft);
    form.addEventListener("change", saveDraft);
    return () => {
      form.removeEventListener("input", saveDraft);
      form.removeEventListener("change", saveDraft);
      window.clearTimeout(timer);
    };
  }, [draftKey, pages]);

  function restoreDraft() {
    if (!savedDraft || !formRef.current) return;
    try {
      const draft = JSON.parse(savedDraft) as {
        values: Record<string, string>;
        pages: ImportantPageInput[];
      };
      Object.entries(draft.values).forEach(([name, value]) => {
        const field = formRef.current?.elements.namedItem(name);
        if (
          field instanceof HTMLInputElement ||
          field instanceof HTMLTextAreaElement ||
          field instanceof HTMLSelectElement
        ) {
          if (field instanceof HTMLInputElement && field.type === "checkbox") {
            field.checked = value === "on";
          } else {
            field.value = value;
          }
        }
      });
      setJournalId(draft.values.id || defaults.id);
      setPages(draft.pages || []);
      setSavedDraft(null);
      setDraftStatus("Draft restored");
    } catch {
      window.localStorage.removeItem(draftKey);
      setSavedDraft(null);
    }
  }

  function openLivePreview() {
    if (!formRef.current) return;
    const data = new FormData(formRef.current);
    setPreviewData({
      id: String(data.get("id") || ""),
      title: String(data.get("title") || "Untitled journal"),
      type: String(data.get("type") || "DAILY"),
      status: String(data.get("status") || "ACTIVE"),
      startDate: String(data.get("startDate") || ""),
      endDate: String(data.get("endDate") || ""),
      physicalLocation: String(data.get("physicalLocation") || ""),
      description: String(data.get("description") || ""),
      topics: String(data.get("topics") || ""),
      notes: String(data.get("notes") || ""),
      publicShowDates: data.has("publicShowDates"),
      publicShowStatus: data.has("publicShowStatus"),
      publicShowLocation: data.has("publicShowLocation"),
      publicShowDescription: data.has("publicShowDescription"),
      publicShowTopics: data.has("publicShowTopics"),
      publicShowPages: data.has("publicShowPages"),
      publicShowNotes: data.has("publicShowNotes"),
      publicShowFiles: data.has("publicShowFiles"),
    });
  }

  function updatePage(
    index: number,
    field: keyof ImportantPageInput,
    value: string,
  ) {
    setPages((current) =>
      current.map((page, pageIndex) =>
        pageIndex === index ? { ...page, [field]: value } : page,
      ),
    );
  }

  function movePage(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= pages.length) return;
    setPages((current) => {
      const reordered = [...current];
      [reordered[index], reordered[target]] = [
        reordered[target],
        reordered[index],
      ];
      return reordered;
    });
  }

  function pageSortValue(pageNumber: string) {
    const match = pageNumber.match(/\d+/);
    return match ? Number(match[0]) : Number.MAX_SAFE_INTEGER;
  }

  return (
    <form
      action={action}
      className="journal-form"
      ref={formRef}
      onSubmit={(event) => {
        if (
          idChanged &&
          !window.confirm(
            `Changing ${originalId} to ${journalId.trim().toUpperCase()} changes the private full-view URL. Continue if you understand that NFC tags using the private link must be rewritten. The public quick-view link stays the same.`,
          )
        ) {
          event.preventDefault();
          return;
        }
        window.localStorage.removeItem(draftKey);
      }}
    >
      {previewData ? (
        <div className="live-preview-overlay" role="dialog" aria-modal="true">
          <div className="live-preview-shell">
            <div className="preview-banner">
              Live preview · unsaved changes
              <button
                aria-label="Close preview"
                onClick={() => setPreviewData(null)}
                type="button"
              >
                ×
              </button>
            </div>
            <div className="public-journal preview-journal">
              <header className="public-journal-header">
                <div className="journal-heading-meta">
                  <span className="journal-id">{String(previewData.id)}</span>
                  <span className="journal-type-badge">
                    {
                      journalTypeDetails[
                        previewData.type as JournalType
                      ].label
                    }
                  </span>
                  {previewData.publicShowStatus ? (
                    <span className="status">
                      {String(previewData.status).toLowerCase()}
                    </span>
                  ) : null}
                </div>
                <h1>{String(previewData.title)}</h1>
                {previewData.publicShowDates ? (
                  <p className="journal-dates">
                    {String(previewData.startDate) || "No start date"} —{" "}
                    {String(previewData.endDate) || "Present"}
                  </p>
                ) : null}
              </header>
              {previewData.publicShowDescription &&
              previewData.description ? (
                <section className="public-section lead-section">
                  <p>{String(previewData.description)}</p>
                </section>
              ) : null}
              {previewData.publicShowLocation &&
              previewData.physicalLocation ? (
                <section className="public-quick-fact">
                  <span>Physical location</span>
                  <strong>{String(previewData.physicalLocation)}</strong>
                </section>
              ) : null}
              {previewData.publicShowTopics && previewData.topics ? (
                <section className="public-section">
                  <p className="eyebrow">Major topics</p>
                  <div className="tag-row">
                    {String(previewData.topics)
                      .split(",")
                      .map((topic) => topic.trim())
                      .filter(Boolean)
                      .map((topic) => (
                        <span className="tag" key={topic}>
                          {topic}
                        </span>
                      ))}
                  </div>
                </section>
              ) : null}
              {previewData.publicShowPages && pages.some((page) => page.publicVisible) ? (
                <section className="public-section">
                  <p className="eyebrow">Important pages</p>
                  <div className="public-page-list">
                    {pages
                      .filter((page) => page.publicVisible)
                      .map((page, index) => (
                        <article className="public-page-entry" key={index}>
                          <div className="page-number">
                            <small>Page</small>
                            <strong>{page.pageNumber || "—"}</strong>
                          </div>
                          <div>
                            <h2>{page.shortTitle || "Untitled page"}</h2>
                            {page.description ? <p>{page.description}</p> : null}
                          </div>
                        </article>
                      ))}
                  </div>
                </section>
              ) : null}
              {previewData.publicShowNotes && previewData.notes ? (
                <section className="public-section">
                  <p className="eyebrow">Notes</p>
                  <p className="public-notes">{String(previewData.notes)}</p>
                </section>
              ) : null}
              {previewData.publicShowFiles ? (
                <section className="public-section">
                  <p className="eyebrow">Files and scans</p>
                  <p className="muted">
                    Saved links and uploads will appear here.
                  </p>
                </section>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
      {savedDraft ? (
        <div className="draft-banner">
          <div>
            <strong>Unsaved device draft found</strong>
            <span>Restore your last offline or interrupted edit.</span>
          </div>
          <div>
            <button className="button secondary compact" onClick={restoreDraft} type="button">
              Restore draft
            </button>
            <button
              className="text-button danger"
              onClick={() => {
                window.localStorage.removeItem(draftKey);
                setSavedDraft(null);
              }}
              type="button"
            >
              Discard
            </button>
          </div>
        </div>
      ) : null}
      <input
        name="importantPages"
        type="hidden"
        value={JSON.stringify(pages)}
      />

      <section className="form-section">
        <div className="form-section-heading">
          <span>01</span>
          <div>
            <h2>Journal identity</h2>
            <p>The core information shown in your archive.</p>
          </div>
        </div>
        <div className="form-grid">
          <label>
            Journal ID <em>Required</em>
            <input
              autoCapitalize="characters"
              name="id"
              onChange={(event) => setJournalId(event.target.value)}
              pattern={`${journalTypeDetails[journalType].prefix}-[0-9]{3}`}
              placeholder={idSuggestions[journalType]}
              required
              value={journalId}
            />
            <small>
              {originalId
                ? `Use ${journalTypeDetails[journalType].prefix}- followed by three digits. Changing this value changes the signed-in archive URL.`
                : `Next available ${journalTypeDetails[journalType].label.toLowerCase()} ID suggested automatically.`}
            </small>
          </label>
          {idChanged ? (
            <div className="wide id-change-warning" role="alert">
              <strong>Signed-in archive URL will change</strong>
              <span>
                Bookmarks using <code>/j/{originalId}</code> must be updated to{" "}
                <code>/j/{journalId.trim().toUpperCase()}</code>. The opaque NFC
                URL does not change.
              </span>
            </div>
          ) : null}
          <label>
            Title <em>Required</em>
            <input
              defaultValue={defaults.title}
              name="title"
              placeholder="Senior Year"
              required
            />
          </label>
          <label>
            Journal type
            <select
              name="type"
              onChange={(event) => {
                const nextType = event.target.value as JournalType;
                setJournalType(nextType);
                setJournalId(
                  originalId && nextType === defaults.type
                    ? originalId
                    : idSuggestions[nextType],
                );
              }}
              value={journalType}
            >
              <option value="DAILY">Daily journal</option>
              <option value="DATA">Data journal</option>
              <option value="FIELD">Field journal</option>
            </select>
            <small>
              The type determines the ID prefix and archive label.
            </small>
          </label>
          <label>
            Status
            <select defaultValue={defaults.status} name="status">
              <option value="ACTIVE">Active</option>
              <option value="COMPLETED">Completed</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </label>
          <label>
            Physical location
            <input
              defaultValue={defaults.physicalLocation}
              name="physicalLocation"
              placeholder="Shelf A"
            />
          </label>
          <label>
            Start date
            <input
              defaultValue={defaults.startDate}
              name="startDate"
              type="date"
            />
          </label>
          <label>
            End date
            <input
              defaultValue={defaults.endDate}
              name="endDate"
              type="date"
            />
          </label>
          <label className="wide">
            Description
            <textarea
              defaultValue={defaults.description}
              name="description"
              placeholder="A short description of this journal."
              rows={4}
            />
          </label>
          <label className="wide">
            Major topics
            <input
              defaultValue={defaults.topics}
              name="topics"
              placeholder="Mission prep, photography, scripture study"
            />
            <small>Separate topics with commas.</small>
          </label>
        </div>
      </section>

      <section className="form-section">
        <div className="form-section-heading">
          <span>02</span>
          <div>
            <h2>Important pages</h2>
            <p>Create a quick index into the physical journal.</p>
          </div>
        </div>
        <div className="important-page-list" id="important-pages">
          {pages.length > 1 ? (
            <div className="page-list-tools">
              <span>Display order is saved with the journal.</span>
              <button
                className="text-button"
                onClick={() =>
                  setPages((current) =>
                    [...current].sort(
                      (a, b) =>
                        pageSortValue(a.pageNumber) -
                        pageSortValue(b.pageNumber),
                    ),
                  )
                }
                type="button"
              >
                Sort by page number
              </button>
            </div>
          ) : null}
          {pages.map((page, index) => (
            <div className="important-page-editor" key={index}>
              <div className="page-editor-heading">
                <strong>Entry {index + 1}</strong>
                <div className="page-editor-actions">
                  <button
                    aria-label={`Move entry ${index + 1} up`}
                    className="text-button"
                    disabled={index === 0}
                    onClick={() => movePage(index, -1)}
                    type="button"
                  >
                    ↑
                  </button>
                  <button
                    aria-label={`Move entry ${index + 1} down`}
                    className="text-button"
                    disabled={index === pages.length - 1}
                    onClick={() => movePage(index, 1)}
                    type="button"
                  >
                    ↓
                  </button>
                  <button
                    className="text-button danger"
                    onClick={() =>
                      setPages((current) =>
                        current.filter((_, pageIndex) => pageIndex !== index),
                      )
                    }
                    type="button"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <div className="form-grid">
                <label>
                  Page number
                  <input
                    onChange={(event) =>
                      updatePage(index, "pageNumber", event.target.value)
                    }
                    placeholder="42 or 42–45"
                    value={page.pageNumber}
                  />
                </label>
                <label>
                  Short title
                  <input
                    onChange={(event) =>
                      updatePage(index, "shortTitle", event.target.value)
                    }
                    placeholder="Photography plans"
                    value={page.shortTitle}
                  />
                </label>
                <label className="wide">
                  Description
                  <textarea
                    onChange={(event) =>
                      updatePage(index, "description", event.target.value)
                    }
                    placeholder="Why this page matters."
                    rows={3}
                    value={page.description}
                  />
                </label>
                <label className="wide">
                  Tags
                  <input
                    onChange={(event) =>
                      updatePage(index, "tags", event.target.value)
                    }
                    placeholder="Photography, plans"
                    value={page.tags}
                  />
                </label>
                <label className="wide page-public-toggle">
                  <input
                    checked={page.publicVisible}
                    onChange={(event) =>
                      setPages((current) =>
                        current.map((entry, pageIndex) =>
                          pageIndex === index
                            ? {
                                ...entry,
                                publicVisible: event.target.checked,
                              }
                            : entry,
                        ),
                      )
                    }
                    type="checkbox"
                  />
                  <span>Show this page in the public NFC view</span>
                </label>
              </div>
            </div>
          ))}
          <button
            className="button secondary"
            onClick={() => setPages((current) => [...current, { ...emptyPage }])}
            type="button"
          >
            ＋ Add important page
          </button>
        </div>
      </section>

      <section className="form-section">
        <div className="form-section-heading">
          <span>03</span>
          <div>
            <h2>Notes and files</h2>
            <p>Optional references stored alongside the catalog entry.</p>
          </div>
        </div>
        <div className="form-grid">
          <label className="wide">
            Notes
            <textarea defaultValue={defaults.notes} name="notes" rows={5} />
          </label>
          <label className="wide">
            PDF scan link
            <input
              defaultValue={defaults.pdfScanLink}
              inputMode="url"
              name="pdfScanLink"
              placeholder="https://…"
              type="url"
            />
          </label>
          <label className="wide">
            Photo and file links
            <textarea
              defaultValue={defaults.fileLinks}
              name="fileLinks"
              placeholder={"https://…\nhttps://…"}
              rows={4}
            />
            <small>One URL per line.</small>
          </label>
        </div>
      </section>

      <section className="form-section public-view-section">
        <div className="form-section-heading">
          <span>04</span>
          <div>
            <h2>Public NFC view</h2>
            <p>
              Choose what can be opened from the NFC tag without signing in.
            </p>
          </div>
        </div>
        <label className="public-enable">
          <input
            defaultChecked={defaults.publicEnabled}
            name="publicEnabled"
            type="checkbox"
          />
          <span>
            <strong>Enable no-login NFC view</strong>
            <small>
              Anyone with the unguessable NFC link can see the selected
              information while this is enabled.
            </small>
          </span>
        </label>
        <fieldset className="public-field-picker">
          <legend>Information visible without signing in</legend>
          {[
            ["publicShowDates", "Dates", defaults.publicShowDates],
            ["publicShowStatus", "Status", defaults.publicShowStatus],
            [
              "publicShowLocation",
              "Physical location",
              defaults.publicShowLocation,
            ],
            [
              "publicShowDescription",
              "Description",
              defaults.publicShowDescription,
            ],
            ["publicShowTopics", "Major topics", defaults.publicShowTopics],
            [
              "publicShowPages",
              "Important pages",
              defaults.publicShowPages,
            ],
            ["publicShowNotes", "Notes", defaults.publicShowNotes],
            [
              "publicShowFiles",
              "PDF and file links",
              defaults.publicShowFiles,
            ],
          ].map(([name, label, enabled]) => (
            <label className="check-card" key={String(name)}>
              <input
                defaultChecked={Boolean(enabled)}
                name={String(name)}
                onChange={() => {
                  window.setTimeout(() => {
                    const form = formRef.current;
                    setSensitiveExposure(
                      ["publicShowLocation", "publicShowNotes", "publicShowFiles"].some(
                        (fieldName) =>
                          (
                            form?.elements.namedItem(
                              fieldName,
                            ) as HTMLInputElement | null
                          )?.checked,
                      ),
                    );
                  });
                }}
                type="checkbox"
              />
              <span>{String(label)}</span>
            </label>
          ))}
        </fieldset>
        {sensitiveExposure ? (
          <div className="privacy-warning" role="alert">
            <strong>Sensitive information selected</strong>
            <span>
              Anyone with the public NFC link may see location, private notes,
              or attached files. Use Preview public view before sharing it.
            </span>
          </div>
        ) : null}
        <div className="public-preview-actions">
          <button
            className="button secondary"
            onClick={openLivePreview}
            type="button"
          >
            Preview unsaved public view
          </button>
        </div>
        <p className="privacy-note">
          Notes, physical location, and file links are hidden by default because
          they are more likely to contain private information.
        </p>
      </section>

      <div className="form-actions">
        <span className="draft-status">{draftStatus}</span>
        <button className="button primary" type="submit">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
