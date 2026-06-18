"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

export function PhotoUploader({ journalId }: { journalId: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);

  async function upload(file: File) {
    setUploading(true);
    setStatus("Uploading…");
    const formData = new FormData();
    formData.set("file", file);
    const response = await fetch(`/api/journals/${journalId}/uploads`, {
      method: "POST",
      body: formData,
    });
    const result = (await response.json()) as { error?: string };
    setUploading(false);
    if (!response.ok) {
      setStatus(result.error || "Upload failed.");
      return;
    }
    setStatus("Upload complete");
    router.refresh();
  }

  return (
    <div className="photo-uploader">
      <input
        accept="image/*,application/pdf"
        capture="environment"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
          event.target.value = "";
        }}
        ref={inputRef}
        type="file"
      />
      <button
        className="button secondary"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        type="button"
      >
        {uploading ? "Uploading…" : "Take photo or upload file"}
      </button>
      {status ? <span>{status}</span> : null}
    </div>
  );
}
