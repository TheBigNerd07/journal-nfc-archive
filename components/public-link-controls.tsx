"use client";

export function PublicLinkControls({
  enabled,
  previewHref,
  replaceTokenAction,
  disableAction,
}: {
  enabled: boolean;
  previewHref: string;
  replaceTokenAction: () => void | Promise<void>;
  disableAction: () => void | Promise<void>;
}) {
  return (
    <div className="public-link-controls">
      <a className="button secondary" href={previewHref} target="_blank">
        Preview public view
      </a>
      <form
        action={replaceTokenAction}
        onSubmit={(event) => {
          if (
            !window.confirm(
              "Replace the NFC token only if its URL may have been exposed. The current tag and QR code will stop working and must be rewritten. Continue?",
            )
          ) {
            event.preventDefault();
          }
        }}
      >
        <button className="button secondary" type="submit">
          Replace exposed NFC token
        </button>
      </form>
      {enabled ? (
        <form
          action={disableAction}
          onSubmit={(event) => {
            if (
              !window.confirm(
                "Disable the public view? The same NFC URL will require sign-in and then open the full archive.",
              )
            ) {
              event.preventDefault();
            }
          }}
        >
          <button className="button danger-button" type="submit">
            Disable public view
          </button>
        </form>
      ) : null}
    </div>
  );
}
