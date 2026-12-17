import type { Metadata } from "next";
import { LegalLinks, Ph } from "@/components/Legal";

export const metadata: Metadata = { title: "Impressum – Zusi" };

export default function ImprintPage() {
  return (
    <article className="page legal">
      <p className="legal-draft">
        <Ph>Entwurf – vor dem Start prüfen lassen und diese Zeile entfernen</Ph>
      </p>
      <h1 className="h-page">Impressum</h1>
      <section>
        <h2>Angaben gemäß § 5 DDG</h2>
        <p>
          Zusi
          <br />
          Leokadia Durach
          <br />
          Elsaweg 19
          <br />
          70597 Stuttgart
        </p>
      </section>
      <section>
        <h2>Kontakt</h2>
        <p>
          E-Mail: <a href="mailto:lelia.kooperation@yahoo.com">lelia.kooperation@yahoo.com</a>
          <br />
          Telefon: <a href="tel:+491708950953">0170 8950953</a>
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
