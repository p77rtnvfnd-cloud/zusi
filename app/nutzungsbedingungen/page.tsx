import type { Metadata } from "next";
import { LegalLinks, Ph } from "@/components/Legal";
import { LEGAL_DATE, TERMS_VERSION } from "@/lib/legal";

export const metadata: Metadata = { title: "Nutzungsbedingungen – Zusi" };

export default function TermsPage() {
  return (
    <article className="page legal">
      <p className="legal-draft">
        <Ph>Entwurf – vor dem Start rechtlich prüfen lassen und diese Zeile entfernen</Ph>
      </p>
      <h1 className="h-page">Nutzungsbedingungen</h1>
      <p className="lead">
        Zusi hilft Bewohnerinnen eines Wohnheims, zu dritt kleine Pläne in der Stadt zu machen. Damit sich alle
        wohlfühlen, gelten diese Regeln.
      </p>

      <section>
        <h2>1. Anbieterin</h2>
        <p>
          Zusi wird angeboten von <Ph>Vorname Nachname, Anschrift</Ph> (siehe Impressum). Die Nutzung ist in der
          Pilotphase kostenlos.
        </p>
      </section>

      <section>
        <h2>2. Wer mitmachen kann</h2>
        <ul>
          <li>Du bist mindestens 18 Jahre alt.</li>
          <li>Du wohnst in dem Wohnheim, dessen Einladungscode du nutzt, und gibst den Code nicht weiter.</li>
          <li>
            Zusi richtet sich an <Ph>Zielgruppe rechtssicher formulieren, z. B. „Bewohnerinnen“ – AGG prüfen lassen</Ph>.
          </li>
          <li>Pro Person gibt es ein Konto. Angaben im Profil müssen stimmen, Fantasie-Profile sind nicht erlaubt.</li>
        </ul>
      </section>

      <section>
        <h2>3. So gehen wir miteinander um</h2>
        <ul>
          <li>Respektvoll und freundlich. Keine Beleidigungen, Belästigung, Drohungen oder Diskriminierung.</li>
          <li>Treffpunkte sind öffentliche Orte. Keine Privatadressen in Plänen.</li>
          <li>Keine Werbung, kein Verkauf, keine Anwerbung für Gruppen, Parteien oder Geschäftsmodelle.</li>
          <li>Keine Fotos oder Nachrichten von anderen weitergeben oder veröffentlichen.</li>
          <li>Wenn du nicht kommen kannst, gib deinen Streifen rechtzeitig zurück.</li>
        </ul>
      </section>

      <section>
        <h2>4. Treffen und eigene Verantwortung</h2>
        <p>
          Zusi bringt Menschen zusammen, organisiert die Treffen aber nicht selbst. Jede ist für sich selbst
          verantwortlich und trägt ihre Kosten selbst. Wir prüfen die Identität anderer Nutzerinnen nicht über den
          Einladungscode und die Bestätigung hinaus. Vertrau deinem Gefühl. Du kannst jederzeit absagen, melden oder
          blockieren. In einem Notfall ruf 110.
        </p>
      </section>

      <section>
        <h2>5. Melden und Sperren</h2>
        <p>
          Verstöße kannst du in deiner Runde melden. Wir schauen uns Meldungen vertraulich an. Bei Verstößen gegen diese
          Regeln können wir Inhalte entfernen und Konten vorübergehend oder dauerhaft sperren. Bei schweren Verstößen
          tun wir das ohne Vorwarnung.
        </p>
      </section>

      <section>
        <h2>6. Deine Inhalte</h2>
        <p>
          Du bleibst Inhaberin deiner Inhalte, also Pläne, Nachrichten und Foto. Du erlaubst uns, sie innerhalb von Zusi
          den vorgesehenen Personen anzuzeigen, solange sie gespeichert sind. Lade nur Fotos hoch, auf denen du selbst
          zu sehen bist.
        </p>
      </section>

      <section>
        <h2>7. Kündigen</h2>
        <p>
          Du kannst dein Konto jederzeit im Profil löschen. Wir können die Nutzung mit einer Frist von zwei Wochen
          beenden, zum Beispiel wenn der Pilot endet. Aus wichtigem Grund können wir sie auch sofort beenden.
        </p>
      </section>

      <section>
        <h2>8. Haftung</h2>
        <p>
          Wir haften unbeschränkt bei Vorsatz und grober Fahrlässigkeit sowie bei Verletzung von Leben, Körper oder
          Gesundheit. Bei leichter Fahrlässigkeit haften wir nur, wenn eine wesentliche Pflicht verletzt wird, auf deren
          Erfüllung du vertrauen darfst. Dann ist die Haftung auf den typischen, vorhersehbaren Schaden begrenzt. Für das
          Verhalten anderer Nutzerinnen bei Treffen haften wir nicht. Zusi ist ein Pilot. Wir bemühen uns um einen
          stabilen Betrieb, können ihn aber nicht garantieren.
        </p>
      </section>

      <section>
        <h2>9. Änderungen</h2>
        <p>
          Wenn sich diese Bedingungen wesentlich ändern, informieren wir dich vorher in der App und bitten bei Bedarf um
          erneute Zustimmung. Es gilt deutsches Recht.
        </p>
      </section>

      <p className="hint">
        Fassung {TERMS_VERSION} · Stand: <Ph>{LEGAL_DATE}</Ph>
      </p>
      <LegalLinks />
    </article>
  );
}
