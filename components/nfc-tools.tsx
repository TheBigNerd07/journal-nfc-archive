"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";

export function NfcTools({ journalId }: { journalId: string }) {
  const [url, setUrl] = useState(`/j/${journalId}`);
  const [qrCode, setQrCode] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const publicUrl = `${window.location.origin}/j/${journalId}`;
    setUrl(publicUrl);
    QRCode.toDataURL(publicUrl, {
      width: 360,
      margin: 2,
      color: { dark: "#252b25", light: "#ffffff" },
      errorCorrectionLevel: "M",
    }).then(setQrCode);
  }, [journalId]);

  async function copyUrl() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <section className="nfc-card">
      <div className="nfc-copy">
        <p className="eyebrow">NFC address</p>
        <h2>Tap destination</h2>
        <p>
          Write this exact URL to the journal’s NFC tag. The QR code is a
          camera-friendly backup.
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
          // QR codes are generated locally from the current page origin.
          // eslint-disable-next-line @next/next/no-img-element
          <img alt={`QR code for ${url}`} height="164" src={qrCode} width="164" />
        ) : (
          <div className="qr-placeholder" />
        )}
        <span>Scan to open {journalId}</span>
      </div>
    </section>
  );
}
