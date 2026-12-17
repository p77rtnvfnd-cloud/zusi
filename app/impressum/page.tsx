import type { Metadata } from "next";
import { LegalLinks, Ph } from "@/components/Legal";

export const metadata: Metadata = { title: "Impressum – Zusi" };

export default function ImprintPage() {
  return (
    <article className="page legal">
      <p className="legal-draft">
        <Ph>Entwurf – Angaben eintragen und diese Zeile entfernen</Ph>
      </p>
      <h1 className="h-page">Impressum</h1>
      <section>
        <h2>Angaben gemäß § 5 DDG</h2>
        <p>
          <Ph>Vorname Nachname</Ph>
          <br />
          <Ph>ggf. Firmenname / „Zusi“ als Projektname</Ph>
          <br />
          <Ph>Straße Hausnummer</Ph>
          <br />
          <Ph>PLZ Ort</Ph>
        </p>
      </section>
      <section>
        <h2>Kontakt</h2>
        <p>
          E-Mail: <Ph>hallo@…</Ph>
          <br />
          Telefon: <Ph>Telefonnummer oder zweiter schneller Kontaktweg</Ph>
        </p>
      </section>
      <section>
        <h2>Umsatzsteuer</h2>
        <p>
          <Ph>USt-IdNr. nach § 27a UStG – oder Zeile entfernen, falls nicht vorhanden</Ph>
        </p>
      </section>
      <section>
        <h2>Verbraucherstreitbeilegung</h2>
        <p>
          Wir sind nicht verpflichtet und nicht bereit, an Streitbeilegungsverfahren vor einer
          Verbraucherschlichtungsstelle teilzunehmen.
        </p>
      </section>
      <LegalLinks />
    </article>
  );
}
