"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, type ReactNode } from "react";
import { useDemo } from "./DemoStore";
import { Icon } from "./ui";

export function AppShell({ children }: { children: ReactNode }) {
  const { ready, state, reset, toast } = useDemo();
  const pathname = usePathname();
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const openReset = () => {
    dialogRef.current?.showModal();
    cancelRef.current?.focus();
  };

  const hasMeeting = !!state.meeting;
  const showNav = ready && (state.inviteAccepted || pathname !== "/");
  const tabs = [
    { href: "/entdecken", label: "Entdecken", icon: "cards" as const, active: pathname === "/entdecken" },
    {
      href: hasMeeting ? "/treffen" : "/runde",
      label: hasMeeting ? "Treffen" : "Runde",
      icon: "group" as const,
      active: pathname === "/runde" || pathname === "/treffen",
    },
    { href: "/plan-erstellen", label: "Neuer Plan", icon: "plus" as const, active: pathname === "/plan-erstellen" },
    { href: "/profil", label: "Profil", icon: "user" as const, active: pathname === "/profil" },
  ];

  // Die echte App (/live) hat ihre eigene Oberfläche ohne Demo-Hinweise
  if (pathname === "/live" || pathname.startsWith("/live/")) return <>{children}</>;
  // Rechtstexte: schlicht, ohne Demo-Hinweise
  if (["/datenschutz", "/impressum", "/nutzungsbedingungen"].some((p) => pathname.startsWith(p)))
    return (
      <div className="shell">
        <a href="#main" className="skip-link">
          Zum Inhalt springen
        </a>
        <header className="topbar">
          <Link href="/" className="brand" aria-label="Zusi – Startseite">
            <span className="brand-mark" aria-hidden="true">
              zusi
            </span>
          </Link>
        </header>
        <main id="main" tabIndex={-1}>
          {children}
        </main>
      </div>
    );

  const confirmReset = () => {
    reset();
    dialogRef.current?.close();
    router.push("/");
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="shell">
      <a href="#main" className="skip-link">
        Zum Inhalt springen
      </a>
      <header className="topbar">
        <Link href="/" className="brand" aria-label="Zusi – zur Einladung">
          <span className="brand-mark" aria-hidden="true">
            zusi
          </span>
          <span className="demo-tag" aria-hidden="true">
            Demo
          </span>
        </Link>
        <button
          type="button"
          className="reset-btn"
          onClick={openReset}
          aria-haspopup="dialog"
        >
          <Icon name="reset" size={16} />
          Demo zurücksetzen
        </button>
      </header>
      <p className="demo-strip">
        Demo-Prototyp · Personen, Orte &amp; Chats sind erfunden und nur auf diesem Gerät gespeichert.
      </p>

      <main id="main" tabIndex={-1} className={showNav ? "with-nav" : ""}>
        {ready ? (
          children
        ) : (
          <p className="loading" aria-busy="true">
            Demo wird geladen …
          </p>
        )}
      </main>

      {showNav && (
        <nav className="tabbar" aria-label="Hauptnavigation">
          {tabs.map((t) => (
            <Link
              key={t.label}
              href={t.href}
              className={`tab${t.active ? " active" : ""}`}
              aria-current={t.active ? "page" : undefined}
            >
              <Icon name={t.icon} size={22} />
              <span>{t.label}</span>
            </Link>
          ))}
        </nav>
      )}

      <div className="toast-region" role="status" aria-live="polite">
        {toast && <div className="toast">{toast}</div>}
      </div>

      <dialog ref={dialogRef} className="dialog" aria-labelledby="reset-title" aria-describedby="reset-desc">
        <h2 id="reset-title">Demo zurücksetzen?</h2>
        <p id="reset-desc">
          Zeitfenster, Entscheidungen, Treffen, Chat-Nachrichten, eigene Pläne und dein Demo-Profil samt Foto werden auf diesem Gerät gelöscht.
          Die Demo startet wieder bei der Einladung.
        </p>
        <div className="dialog-actions">
          <button ref={cancelRef} type="button" className="btn btn-ghost" onClick={() => dialogRef.current?.close()}>
            Abbrechen
          </button>
          <button type="button" className="btn btn-danger" onClick={confirmReset}>
            Ja, zurücksetzen
          </button>
        </div>
      </dialog>
    </div>
  );
}
