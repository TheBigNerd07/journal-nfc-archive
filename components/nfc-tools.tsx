"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";

export function NfcTools({
  publicEnabled,
  publicSlug,
}: {
  publicEnabled: boolean;
  publicSlug: string;
}) {
  const [url, setUrl] = useState("");
  const [qrCode, setQrCode] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const selectedUrl = `${window.location.origin}/nfc/${publicSlug}`;
    setUrl(selectedUrl);
    setCopied(false);
    QRCode.toDataURL(selectedUrl, {
      width: 360,
      margin: 2,
      color: { dark: "#252b25", light: "#ffffff" },
      errorCorrectionLevel: "M",
    }).then(setQrCode);
  }, [publicSlug]);

  async function copyUrl() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <section className="nfc-card">
      <div className="nfc-copy">
        <p className="eyebrow">NFC address</p>
        <h2>Permanent tag address</h2>
        <p>
          Write this URL to the NFC tag. It stays the same when the journal
          title, type, archive ID, or public-view setting changes.
        </p>
        <p className="nfc-disabled-note">
          {publicEnabled
            ? "Currently opens the selected public fields without sign-in."
            : "Currently requires sign-in, then opens the full archive entry."}
        </p>
        <div className="url-copy-row">
          <code>{url}</code>
          <button className="button secondary compact" onClick={copyUrl}>
            {copied ? "Copied" : "Copy URL"}
          </button>
        </div>
      </div>
      <div className="qr-frame">
        {qrCode ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img alt={`QR code for ${url}`} height="164" src={qrCode} width="164" />
        ) : (
          <div className="qr-placeholder" />
        )}
        <span>Stable NFC link</span>
      </div>
    </section>
  );
}
