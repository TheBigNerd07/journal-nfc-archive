"use client";

export function DeleteJournalButton({
  action,
  title,
}: {
  action: () => void | Promise<void>;
  title: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(`Permanently delete “${title}”?`)) {
          event.preventDefault();
        }
      }}
    >
      <button className="button danger-button" type="submit">
        Delete journal
      </button>
    </form>
  );
}
