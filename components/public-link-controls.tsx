"use client";

export function PublicLinkControls({
  enabled,
  previewHref,
  regenerateAction,
  revokeAction,
}: {
  enabled: boolean;
  previewHref: string;
  regenerateAction: () => void | Promise<void>;
  revokeAction: () => void | Promise<void>;
}) {
  return (
    <div className="public-link-controls">
      <a className="button secondary" href={previewHref} target="_blank">
        Preview public view
      </a>
      <form
        action={regenerateAction}
        onSubmit={(event) => {
          if (
            enabled &&
            !window.confirm(
              "Regenerating the public link immediately invalidates the current NFC URL. Continue?",
            )
          ) {
            event.preventDefault();
          }
        }}
      >
        <button className="button secondary" type="submit">
          {enabled ? "Regenerate public link" : "Enable new public link"}
        </button>
      </form>
      {enabled ? (
        <form
          action={revokeAction}
          onSubmit={(event) => {
            if (
              !window.confirm(
                "Revoke public access? The current public NFC link will stop working immediately.",
              )
            ) {
              event.preventDefault();
            }
          }}
        >
          <button className="button danger-button" type="submit">
            Revoke public link
          </button>
        </form>
      ) : null}
    </div>
  );
}
