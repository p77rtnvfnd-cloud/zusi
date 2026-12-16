"use client";

import { useEffect, useState } from "react";
import { BASE } from "@/lib/base";
import { Icon } from "./ui";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "zusi-install-hint-dismissed";

/** Hinweis „Zusi auf den Home-Bildschirm“ – Android/Chrome mit Button, iPhone mit Anleitung */
export function InstallHint() {
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone || localStorage.getItem(DISMISS_KEY)) return;

    const ua = navigator.userAgent;
    const isIos = /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && "ontouchend" in document);
    if (isIos) {
      setIos(true);
      setVisible(true);
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as BeforeInstallPromptEvent);
      setVisible(true);
    };
    const onInstalled = () => setVisible(false);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, "1");
    setVisible(false);
  };

  const install = async () => {
    if (!prompt) return;
    await prompt.prompt();
    const choice = await prompt.userChoice;
    if (choice.outcome === "accepted") setVisible(false);
    setPrompt(null);
  };

  return (
    <aside className="install-hint" aria-labelledby="install-title">
      <img src={`${BASE}/icons/icon-192.png`} alt="" width={44} height={44} />
      <div className="install-text">
        <p id="install-title">
          <strong>Zusi als App installieren</strong>
        </p>
        {ios ? (
          <p>
            Tippe in Safari auf <b>Teilen</b> und dann auf <b>„Zum Home-Bildschirm“</b>.
          </p>
        ) : (
          <p>Mit eigenem Icon auf dem Home-Bildschirm – funktioniert auch offline.</p>
        )}
        {!ios && prompt && (
          <button type="button" className="btn btn-secondary install-btn" onClick={install}>
            Installieren
          </button>
        )}
      </div>
      <button type="button" className="install-close" onClick={dismiss} aria-label="Hinweis ausblenden">
        <Icon name="x" size={18} />
      </button>
    </aside>
  );
}
