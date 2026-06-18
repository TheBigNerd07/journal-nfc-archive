"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";

export function NfcTools({
  journalId,
  publicEnabled,
  publicSlug,
}: {
  journalId: string;
  publicEnabled: boolean;
  publicSlug: string;
}) {
  const [mode, setMode] = useState<"public" | "private">(
    publicEnabled ? "public" : "private",
  );
  const [url, setUrl] = useState("");
  const [qrCode, setQrCode] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const path =
      mode === "public" ? `/nfc/${publicSlug}` : `/j/${journalId}`;
    const selectedUrl = `${window.location.origin}${path}`;
    setUrl(selectedUrl);
    setCopied(false);
    QRCode.toDataURL(selectedUrl, {
      width: 360,
      margin: 2,
      color: { dark: "#252b25", light: "#ffffff" },
      errorCorrectionLevel: "M",
    }).then(setQrCode);
  }, [journalId, mode, publicSlug]);

  async function copyUrl() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <section className="nfc-card">
      <div className="nfc-copy">
        <p className="eyebrow">NFC address</p>
        <h2>Choose the tap destination</h2>
        <div className="nfc-mode-picker" role="group" aria-label="NFC link type">
          <button
            className={mode === "public" ? "active" : ""}
            disabled={!publicEnabled}
            onClick={() => setMode("public")}
            type="button"
          >
            <strong>Quick public view</strong>
            <span>No sign-in required</span>
          </button>
          <button
            className={mode === "private" ? "active" : ""}
            onClick={() => setMode("private")}
            type="button"
          >
            <strong>Full archive view</strong>
            <span>Sign-in required</span>
          </button>
        </div>
        {!publicEnabled ? (
          <p className="nfc-disabled-note">
            Enable the public NFC view while editing this journal to use the
            no-login link.
          </p>
        ) : null}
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
        <span>
          {mode === "public" ? "Public quick view" : "Private full view"}
        </span>
      </div>
    </section>
  );
}
