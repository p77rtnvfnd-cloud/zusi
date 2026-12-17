"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useLive } from "./LiveProvider";
import { Icon } from "./ui";

export function LiveShell({ children }: { children: ReactNode }) {
  const { profile, dorm, toast, loading, configured } = useLive();
  const pathname = usePathname();
  const showNav = !!profile;
  const tabs = [
    { href: "/live/entdecken", label: "Pinnwand", icon: "cards" as const },
    { href: "/live/runden", label: "Runden", icon: "group" as const, also: "/live/runde" },
    { href: "/live/plan-erstellen", label: "Neuer Plan", icon: "plus" as const },
    { href: "/live/profil", label: "Profil", icon: "user" as const },
  ];
  const active = (t: (typeof tabs)[number]) =>
    pathname.startsWith(t.href) || (t.also ? pathname.startsWith(t.also) : false);

  return (
    <div className="shell">
      <a href="#main" className="skip-link">
        Zum Inhalt springen
      </a>
      <header className="topbar">
        <Link href={profile ? "/live/entdecken" : "/live"} className="brand" aria-label="Zusi – Startseite">
          <span className="brand-mark" aria-hidden="true">
            zusi
          </span>
        </Link>
        {dorm && <span className="dorm-tag">{dorm.name}</span>}
      </header>

      <main id="main" tabIndex={-1} className={showNav ? "with-nav" : ""}>
        {!configured ? (
          <div className="page">
            <h1 className="h-page">Noch nicht eingerichtet</h1>
            <p className="lead">
              Die echte Version braucht eine Datenbank. Bis dahin kannst du die <Link href="/">Demo</Link> ausprobieren.
            </p>
          </div>
        ) : loading ? (
          <p className="loading" aria-busy="true">
            Zusi lädt …
          </p>
        ) : (
          children
        )}
      </main>

      {showNav && (
        <nav className="tabbar" aria-label="Hauptnavigation">
          {tabs.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className={`tab${active(t) ? " active" : ""}`}
              aria-current={active(t) ? "page" : undefined}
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
    </div>
  );
}

/** Leitet weiter, solange jemand nicht angemeldet oder noch nicht beigetreten ist */
export function RequireProfile({ children }: { children: ReactNode }) {
  const { profile, loading } = useLive();
  if (loading) return null;
  if (!profile)
    return (
      <div className="page">
        <h1 className="h-page">Bitte anmelden</h1>
        <p className="lead">Melde dich an und tritt mit dem Einladungscode deines Wohnheims bei.</p>
        <Link href="/live" className="btn btn-primary btn-block">
          Zur Anmeldung
        </Link>
      </div>
    );
  return <>{children}</>;
}
