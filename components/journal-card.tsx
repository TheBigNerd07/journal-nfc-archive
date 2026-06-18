import type { Journal, JournalTag, Tag } from "@prisma/client";
import Link from "next/link";
import { formatDate } from "@/lib/journals";
import { journalTypeLabel } from "@/lib/journals";
import { StatusBadge } from "./status-badge";

type JournalWithTopics = Journal & {
  topics: (JournalTag & { tag: Tag })[];
  _count: { importantPages: number };
};

export function JournalCard({ journal }: { journal: JournalWithTopics }) {
  return (
    <article className="journal-card">
      <Link aria-label={`Open ${journal.title}`} href={`/j/${journal.id}`}>
        <div className="card-topline">
          <span className="journal-id">{journal.id}</span>
          <div className="card-badges">
            <span className="journal-type-badge">
              {journalTypeLabel(journal.type)}
            </span>
            <StatusBadge status={journal.status} />
          </div>
        </div>
        <h2>{journal.title}</h2>
        <p className="date-range">
          {formatDate(journal.startDate)} — {formatDate(journal.endDate)}
        </p>
        {journal.description ? (
          <p className="card-description">{journal.description}</p>
        ) : (
          <p className="card-description muted">No description</p>
        )}
        <div className="tag-row">
          {journal.topics.slice(0, 4).map(({ tag }) => (
            <span className="tag" key={tag.id}>
              {tag.name}
            </span>
          ))}
        </div>
        <div className="card-footer">
          <span>{journal.physicalLocation || "Location not set"}</span>
          <span>
            {journal._count.importantPages} important{" "}
            {journal._count.importantPages === 1 ? "page" : "pages"}
          </span>
        </div>
      </Link>
    </article>
  );
}
