import Link from "next/link";

export function EmptyState({
  title = "No journals yet",
  message = "Add your first physical journal to create its NFC address.",
  showAction = true,
}: {
  title?: string;
  message?: string;
  showAction?: boolean;
}) {
  return (
    <div className="empty-state">
      <span aria-hidden="true">⌁</span>
      <h2>{title}</h2>
      <p>{message}</p>
      {showAction ? (
        <Link className="button primary" href="/journals/new">
          Add a journal
        </Link>
      ) : null}
    </div>
  );
}
