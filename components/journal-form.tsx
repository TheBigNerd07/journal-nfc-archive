"use client";

import { useState } from "react";
import type { ImportantPageInput } from "@/lib/journals";

export type JournalFormDefaults = {
  id: string;
  title: string;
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
};

const emptyPage: ImportantPageInput = {
  pageNumber: "",
  shortTitle: "",
  description: "",
  tags: "",
};

export function JournalForm({
  action,
  defaults,
  submitLabel,
  originalId,
}: {
  action: (formData: FormData) => void | Promise<void>;
  defaults: JournalFormDefaults;
  submitLabel: string;
  originalId?: string;
}) {
  const [pages, setPages] = useState<ImportantPageInput[]>(
    defaults.importantPages,
  );
  const [journalId, setJournalId] = useState(defaults.id);
  const idChanged = Boolean(
    originalId && journalId.trim().toUpperCase() !== originalId,
  );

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
      onSubmit={(event) => {
        if (
          idChanged &&
          !window.confirm(
            `Changing ${originalId} to ${journalId.trim().toUpperCase()} changes the NFC URL. Continue only if you will rewrite the physical NFC tag.`,
          )
        ) {
          event.preventDefault();
        }
      }}
    >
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
              pattern="J[0-9]{2,}"
              placeholder="J01"
              required
              value={journalId}
            />
            <small>
              {originalId
                ? "Changing this value changes the NFC URL."
                : "The next available ID is suggested automatically."}
            </small>
          </label>
          {idChanged ? (
            <div className="wide id-change-warning" role="alert">
              <strong>NFC URL will change</strong>
              <span>
                The existing tag points to <code>/j/{originalId}</code>. After
                saving, rewrite it with{" "}
                <code>/j/{journalId.trim().toUpperCase()}</code>.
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
        <div className="important-page-list">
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

      <div className="form-actions">
        <button className="button primary" type="submit">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
