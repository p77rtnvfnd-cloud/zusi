import Link from "next/link";
import type { ReactNode } from "react";

/** Gelb markierter Platzhalter – vor dem Start durch echte Angaben ersetzen */
export function Ph({ children }: { children: ReactNode }) {
  return <mark className="ph">[{children}]</mark>;
}

export function LegalLinks() {
  return (
    <nav className="legal-links" aria-label="Rechtliches">
      <Link href="/datenschutz">Datenschutz</Link>
      <Link href="/nutzungsbedingungen">Nutzungsbedingungen</Link>
      <Link href="/impressum">Impressum</Link>
    </nav>
  );
}
