"use client";

import { useRef } from "react";

export function QuickPageForm({
  action,
}: {
  action: (formData: FormData) => void | Promise<void>;
}) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  return (
    <details className="quick-page" ref={detailsRef}>
      <summary>＋ Quick add important page</summary>
      <form
        action={action}
        onSubmit={() => {
          window.setTimeout(() => {
            if (detailsRef.current) detailsRef.current.open = false;
          }, 200);
        }}
      >
        <label>
          Page number
          <input name="pageNumber" required />
        </label>
        <label>
          Short title
          <input name="shortTitle" required />
        </label>
        <label>
          Description
          <textarea name="description" rows={2} />
        </label>
        <label className="page-public-toggle">
          <input defaultChecked name="publicVisible" type="checkbox" />
          <span>Show in public NFC view</span>
        </label>
        <button className="button primary" type="submit">
          Add page
        </button>
      </form>
    </details>
  );
}
