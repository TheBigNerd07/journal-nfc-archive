import type { JournalStatus, JournalType, Prisma } from "@prisma/client";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { JournalCard } from "@/components/journal-card";
import { Pagination } from "@/components/pagination";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 9;

type HomePageProps = {
  searchParams: Promise<{ page?: string; status?: string; type?: string }>;
};

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const status = ["ACTIVE", "COMPLETED", "ARCHIVED"].includes(
    params.status || "",
  )
    ? (params.status as JournalStatus)
    : undefined;
  const requestedPage = Math.max(1, Number(params.page) || 1);
  const type = ["DAILY", "DATA", "FIELD"].includes(params.type || "")
    ? (params.type as JournalType)
    : undefined;
  const where: Prisma.JournalWhereInput = {
    ...(status ? { status } : {}),
    ...(type ? { type } : {}),
  };

  const [
    total,
    active,
    completed,
    archived,
    daily,
    data,
    field,
    pages,
    filteredTotal,
  ] =
    await Promise.all([
      prisma.journal.count(),
      prisma.journal.count({ where: { status: "ACTIVE" } }),
      prisma.journal.count({ where: { status: "COMPLETED" } }),
      prisma.journal.count({ where: { status: "ARCHIVED" } }),
      prisma.journal.count({ where: { type: "DAILY" } }),
      prisma.journal.count({ where: { type: "DATA" } }),
      prisma.journal.count({ where: { type: "FIELD" } }),
      prisma.importantPage.count(),
      prisma.journal.count({ where }),
    ]);
  const totalPages = Math.max(1, Math.ceil(filteredTotal / PAGE_SIZE));
  const currentPage = Math.min(requestedPage, totalPages);
  const journals = await prisma.journal.findMany({
    where,
    include: {
      topics: { include: { tag: true }, orderBy: { tag: { name: "asc" } } },
      _count: { select: { importantPages: true } },
    },
    orderBy: [{ status: "asc" }, { startDate: "desc" }, { id: "asc" }],
    skip: (currentPage - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });

  function dashboardHref(nextStatus?: JournalStatus) {
    const search = new URLSearchParams();
    if (nextStatus) search.set("status", nextStatus);
    if (type) search.set("type", type);
    const query = search.toString();
    return query ? `/?${query}` : "/";
  }

  function typeHref(nextType?: JournalType) {
    const search = new URLSearchParams();
    if (status) search.set("status", status);
    if (nextType) search.set("type", nextType);
    const query = search.toString();
    return query ? `/?${query}` : "/";
  }

  function pageHref(page: number) {
    const search = new URLSearchParams();
    if (status) search.set("status", status);
    if (type) search.set("type", type);
    if (page > 1) search.set("page", String(page));
    const query = search.toString();
    return query ? `/?${query}` : "/";
  }

  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">Collection overview</p>
          <h1>Your journal archive</h1>
          <p className="hero-copy">
            A durable index for the stories, notes, and ideas stored on your
            shelves.
          </p>
        </div>
        <Link className="button primary" href="/journals/new">
          <span aria-hidden="true">＋</span> Add journal
        </Link>
      </section>

      <section className="stats" aria-label="Archive statistics">
        <div>
          <strong>{total}</strong>
          <span>Total journals</span>
        </div>
        <div>
          <strong>{daily}</strong>
          <span>Daily journals</span>
        </div>
        <div>
          <strong>{data}</strong>
          <span>Data journals</span>
        </div>
        <div>
          <strong>{field}</strong>
          <span>Field journals</span>
        </div>
        <div>
          <strong>{pages}</strong>
          <span>Important pages</span>
        </div>
      </section>

      <div className="section-heading">
        <div>
          <p className="eyebrow">Catalog</p>
          <h2>{status ? `${status[0]}${status.slice(1).toLowerCase()} journals` : "All journals"}</h2>
        </div>
        <Link href="/search">Search and filter →</Link>
      </div>

      <div className="status-shortcuts" aria-label="Filter by status">
        <Link className={!status ? "active" : ""} href={dashboardHref()}>
          All <span>{total}</span>
        </Link>
        <Link
          className={status === "ACTIVE" ? "active" : ""}
          href={dashboardHref("ACTIVE")}
        >
          Active <span>{active}</span>
        </Link>
        <Link
          className={status === "COMPLETED" ? "active" : ""}
          href={dashboardHref("COMPLETED")}
        >
          Completed <span>{completed}</span>
        </Link>
        <Link
          className={status === "ARCHIVED" ? "active" : ""}
          href={dashboardHref("ARCHIVED")}
        >
          Archived <span>{archived}</span>
        </Link>
      </div>
      <div className="type-shortcuts" aria-label="Filter by journal type">
        <span>Type</span>
        <Link className={!type ? "active" : ""} href={typeHref()}>
          All journals
        </Link>
        <Link
          className={type === "DAILY" ? "active" : ""}
          href={typeHref("DAILY")}
        >
          Daily <span>{daily}</span>
        </Link>
        <Link
          className={type === "DATA" ? "active" : ""}
          href={typeHref("DATA")}
        >
          Data <span>{data}</span>
        </Link>
        <Link
          className={type === "FIELD" ? "active" : ""}
          href={typeHref("FIELD")}
        >
          Field <span>{field}</span>
        </Link>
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
          message="No journals currently use this status."
          showAction={!status}
          title="No matching journals"
        />
      )}
    </>
  );
}
