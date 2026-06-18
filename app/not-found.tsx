import Link from "next/link";

export default function NotFound() {
  return (
    <div className="empty-state not-found">
      <span aria-hidden="true">404</span>
      <h1>Journal not found</h1>
      <p>This NFC address does not match a journal in the archive.</p>
      <Link className="button primary" href="/">
        Return to archive
      </Link>
    </div>
  );
}
