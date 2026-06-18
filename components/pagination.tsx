import Link from "next/link";

export function Pagination({
  currentPage,
  totalPages,
  hrefForPage,
}: {
  currentPage: number;
  totalPages: number;
  hrefForPage: (page: number) => string;
}) {
  if (totalPages <= 1) return null;

  const pages = Array.from(
    new Set(
      [1, currentPage - 1, currentPage, currentPage + 1, totalPages].filter(
        (page) => page >= 1 && page <= totalPages,
      ),
    ),
  ).sort((a, b) => a - b);

  return (
    <nav className="pagination" aria-label="Journal pages">
      {currentPage > 1 ? (
        <Link href={hrefForPage(currentPage - 1)}>← Previous</Link>
      ) : (
        <span className="pagination-disabled">← Previous</span>
      )}
      <div>
        {pages.map((page, index) => (
          <span key={page}>
            {index > 0 && page - pages[index - 1] > 1 ? (
              <span className="pagination-gap">…</span>
            ) : null}
            <Link
              aria-current={page === currentPage ? "page" : undefined}
              className={page === currentPage ? "current" : ""}
              href={hrefForPage(page)}
            >
              {page}
            </Link>
          </span>
        ))}
      </div>
      {currentPage < totalPages ? (
        <Link href={hrefForPage(currentPage + 1)}>Next →</Link>
      ) : (
        <span className="pagination-disabled">Next →</span>
      )}
    </nav>
  );
}
