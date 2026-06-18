import type { JournalStatus, JournalType, Prisma } from "@prisma/client";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { JournalCard } from "@/components/journal-card";
import { Pagination } from "@/components/pagination";
import { prisma } from "@/lib/db";

const PAGE_SIZE = 9;

type SearchPageProps = {
  searchParams: Promise<{
    q?: string;
    status?: string;
    topic?: string;
    type?: string;
    page?: string;
  }>;
};

type SearchJournal = Prisma.JournalGetPayload<{
  include: {
    topics: { include: { tag: true } };
    importantPages: { include: { tags: { include: { tag: true } } } };
    _count: { select: { importantPages: true } };
  };
}>;

function normalize(value: string | null | undefined) {
  return (value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase()
    .trim();
}

function searchableText(journal: SearchJournal) {
  return [
    journal.id,
    journal.title,
    journal.description,
    journal.notes,
    journal.physicalLocation,
    ...journal.topics.map(({ tag }) => tag.name),
    ...journal.importantPages.flatMap((page) => [
      page.pageNumber,
      page.shortTitle,
      page.description,
      ...page.tags.map(({ tag }) => tag.name),
    ]),
  ]
    .map(normalize)
    .join(" ");
}

function relevance(journal: SearchJournal, query: string) {
  if (!query) return 0;
  const id = normalize(journal.id);
  const title = normalize(journal.title);
  const topics = journal.topics.map(({ tag }) => normalize(tag.name));
  const pageTitles = journal.importantPages.map((page) =>
    normalize(page.shortTitle),
  );
  let score = 0;

  if (id === query) score += 100;
  else if (id.startsWith(query)) score += 70;
  if (title === query) score += 90;
  else if (title.startsWith(query)) score += 60;
  else if (title.includes(query)) score += 40;
  if (topics.some((topic) => topic === query)) score += 35;
  if (topics.some((topic) => topic.includes(query))) score += 20;
  if (pageTitles.some((title) => title.includes(query))) score += 15;
  if (searchableText(journal).includes(query)) score += 5;
  return score;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = normalize(params.q);
  const topic = normalize(params.topic);
  const status = ["ACTIVE", "COMPLETED", "ARCHIVED"].includes(
    params.status || "",
  )
    ? (params.status as JournalStatus)
    : undefined;
  const requestedPage = Math.max(1, Number(params.page) || 1);
  const type = ["DAILY", "DATA", "FIELD"].includes(params.type || "")
    ? (params.type as JournalType)
    : undefined;

  const [candidates, tags] = await Promise.all([
    prisma.journal.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(type ? { type } : {}),
      },
      include: {
        topics: { include: { tag: true }, orderBy: { tag: { name: "asc" } } },
        importantPages: {
          include: {
            tags: { include: { tag: true } },
          },
        },
        _count: { select: { importantPages: true } },
      },
      orderBy: [{ startDate: "desc" }, { id: "asc" }],
    }),
    prisma.tag.findMany({
      where: { journals: { some: {} } },
      orderBy: { name: "asc" },
    }),
  ]);

  const matches = candidates
    .filter((journal) => {
      const topicMatch =
        !topic ||
        journal.topics.some(({ tag }) => normalize(tag.name) === topic);
      const queryMatch = !query || searchableText(journal).includes(query);
      return topicMatch && queryMatch;
    })
    .sort((a, b) => {
      const scoreDifference = relevance(b, query) - relevance(a, query);
      if (scoreDifference) return scoreDifference;
      return (b.startDate?.getTime() || 0) - (a.startDate?.getTime() || 0);
    });

  const totalPages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const currentPage = Math.min(requestedPage, totalPages);
  const journals = matches.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const hasFilters = Boolean(query || topic || status || type);

  function pageHref(page: number) {
    const search = new URLSearchParams();
    if (params.q?.trim()) search.set("q", params.q.trim());
    if (status) search.set("status", status);
    if (type) search.set("type", type);
    if (params.topic?.trim()) search.set("topic", params.topic.trim());
    if (page > 1) search.set("page", String(page));
    return `/search?${search.toString()}`;
  }

  return (
    <>
      <header className="page-header search-header">
        <p className="eyebrow">Find an entry</p>
        <h1>Search the archive</h1>
        <p>
          Case-insensitive search across titles, descriptions, locations,
          topics, and indexed pages.
        </p>
      </header>

      <form className="search-panel">
        <label className="search-input">
          <span>Search</span>
          <input
            defaultValue={params.q || ""}
            name="q"
            placeholder="Title, topic, page, location…"
            type="search"
          />
        </label>
        <label>
          <span>Status</span>
          <select defaultValue={status || ""} name="status">
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="COMPLETED">Completed</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </label>
        <label>
          <span>Topic</span>
          <select defaultValue={params.topic || ""} name="topic">
            <option value="">All topics</option>
            {tags.map((tag) => (
              <option key={tag.id} value={tag.name}>
                {tag.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Journal type</span>
          <select defaultValue={type || ""} name="type">
            <option value="">All types</option>
            <option value="DAILY">Daily journals</option>
            <option value="DATA">Data journals</option>
            <option value="FIELD">Field journals</option>
          </select>
        </label>
        <button className="button primary" type="submit">
          Search
        </button>
        {hasFilters ? (
          <Link className="clear-link" href="/search">
            Clear
          </Link>
        ) : null}
      </form>

      <div className="section-heading results-heading">
        <div>
          <p className="eyebrow">Results</p>
          <h2>
            {matches.length} {matches.length === 1 ? "journal" : "journals"}
          </h2>
        </div>
        {query ? <span className="ranking-note">Best matches first</span> : null}
      </div>

      {journals.length ? (
        <>
          <section className="journal-grid">
            {journals.map((journal) => (
              <JournalCard journal={journal} key={journal.id} />
            ))}
          </section>
          <Pagination
            currentPage={currentPage}
            hrefForPage={pageHref}
            totalPages={totalPages}
          />
        </>
      ) : (
        <EmptyState
          message="Try a broader search or remove one of the filters."
          showAction={false}
          title="No matching journals"
        />
      )}
    </>
  );
}
