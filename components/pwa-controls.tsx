"use client";

import { useEffect, useState } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function PwaControls() {
  const [installPrompt, setInstallPrompt] =
    useState<InstallPromptEvent | null>(null);
  const [showIosInstall, setShowIosInstall] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js");
    }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in navigator &&
        Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
    setShowIosInstall(ios && !standalone);
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!installPrompt && !showIosInstall) return null;
  return (
    <button
      className="install-button"
      onClick={async () => {
        if (installPrompt) {
          await installPrompt.prompt();
          await installPrompt.userChoice;
          setInstallPrompt(null);
        } else {
          window.alert(
            "On iPhone: tap the Share button in Safari, then choose “Add to Home Screen.”",
          );
        }
      }}
      type="button"
    >
      Install app
    </button>
  );
}
