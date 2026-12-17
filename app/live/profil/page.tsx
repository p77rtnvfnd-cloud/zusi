"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useLive, usePhotoUrls } from "@/components/LiveProvider";
import { RequireProfile } from "@/components/LiveShell";
import { LegalLinks } from "@/components/Legal";
import { Avatar, Icon } from "@/components/ui";
import { HOBBY_SUGGESTIONS, MAX_HOBBIES } from "@/lib/demo";
import { colorFor, errorText, PHOTO_BUCKET, type LiveProfile } from "@/lib/live";
import { dataUrlToBlob, shrinkPhoto } from "@/lib/photo";
import { supabase } from "@/lib/supabase";

export default function LiveProfilePage() {
  return (
    <RequireProfile>
      <ProfileEditor />
    </RequireProfile>
  );
}

function ProfileEditor() {
  const { profile, dorm, session, refreshProfile, signOut, showToast } = useLive();
  const router = useRouter();
  const p = profile as LiveProfile;
  const [name, setName] = useState(p.first_name);
  const [age, setAge] = useState(p.age ? String(p.age) : "");
  const [hobbies, setHobbies] = useState<string[]>(p.hobbies);
  const [custom, setCustom] = useState("");
  const [later, setLater] = useState(p.photo_after_confirm);
  const [showAge, setShowAge] = useState(p.show_age);
  const [errors, setErrors] = useState<{ name?: string; age?: string; photo?: string }>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [blockCount, setBlockCount] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const deleteRef = useRef<HTMLDialogElement>(null);
  const deleteCancelRef = useRef<HTMLButtonElement>(null);
  const photos = usePhotoUrls([p.photo_path]);
  const photo = p.photo_path ? photos[p.photo_path] : undefined;

  useEffect(() => {
    void supabase()
      .from("blocks")
      .select("blocked", { count: "exact", head: true })
      .then(({ count }) => setBlockCount(count ?? 0));
  }, []);

  const dirty =
    name !== p.first_name ||
    age !== (p.age ? String(p.age) : "") ||
    hobbies.join("|") !== p.hobbies.join("|") ||
    later !== p.photo_after_confirm ||
    showAge !== p.show_age;

  const save = async () => {
    const errs: typeof errors = {};
    if (!name.trim()) errs.name = "Dein Vorname fehlt.";
    const n = age ? Number(age) : null;
    if (n !== null && (n < 18 || n > 99)) errs.age = "Zusi ist erst ab 18.";
    setErrors(errs);
    if (errs.name || errs.age) {
      document.getElementById(errs.name ? "pf-name" : "pf-age")?.focus();
      return;
    }
    setSaving(true);
    const { error } = await supabase()
      .from("profiles")
      .update({ first_name: name.trim(), age: n, hobbies, photo_after_confirm: later, show_age: showAge })
      .eq("id", p.id);
    setSaving(false);
    if (error) showToast(errorText(error));
    else {
      showToast("Profil gespeichert.");
      await refreshProfile();
    }
  };

  const onPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrors((x) => ({ ...x, photo: "Bitte wähle ein Bild aus." }));
      return;
    }
    setUploading(true);
    try {
      const blob = await dataUrlToBlob(await shrinkPhoto(file));
      const path = `${p.id}/avatar-${Date.now()}.jpg`;
      const db = supabase();
      const { error: upErr } = await db.storage.from(PHOTO_BUCKET).upload(path, blob, { contentType: "image/jpeg" });
      if (upErr) throw upErr;
      const { error } = await db.from("profiles").update({ photo_path: path }).eq("id", p.id);
      if (error) throw error;
      if (p.photo_path) await db.storage.from(PHOTO_BUCKET).remove([p.photo_path]);
      setErrors((x) => ({ ...x, photo: undefined }));
      showToast("Foto gespeichert.");
      await refreshProfile();
    } catch (err) {
      setErrors((x) => ({ ...x, photo: errorText(err) }));
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = async () => {
    if (!p.photo_path) return;
    const db = supabase();
    await db.from("profiles").update({ photo_path: null }).eq("id", p.id);
    await db.storage.from(PHOTO_BUCKET).remove([p.photo_path]);
    showToast("Foto entfernt.");
    await refreshProfile();
  };

  const full = hobbies.length >= MAX_HOBBIES;
  const toggleHobby = (h: string) => {
    if (hobbies.includes(h)) setHobbies(hobbies.filter((x) => x !== h));
    else if (!full) setHobbies([...hobbies, h]);
  };
  const addCustom = () => {
    const h = custom.trim();
    if (!h || full) return;
    if (!hobbies.some((x) => x.toLowerCase() === h.toLowerCase())) setHobbies([...hobbies, h]);
    setCustom("");
  };
  const chips = [...HOBBY_SUGGESTIONS, ...hobbies.filter((h) => !HOBBY_SUGGESTIONS.includes(h))];

  const unblockAll = async () => {
    if (!window.confirm("Alle Blockierungen aufheben?")) return;
    await supabase().from("blocks").delete().eq("blocker", p.id);
    setBlockCount(0);
    showToast("Blockierungen aufgehoben.");
  };

  const exportData = async () => {
    const { data, error } = await supabase().rpc("export_my_data");
    if (error) {
      showToast(errorText(error));
      return;
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `zusi-meine-daten-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    showToast("Deine Daten wurden heruntergeladen.");
  };

  const deleteAccount = async () => {
    const db = supabase();
    if (p.photo_path) await db.storage.from(PHOTO_BUCKET).remove([p.photo_path]);
    const { error } = await db.rpc("delete_my_account");
    if (error) {
      showToast(errorText(error));
      return;
    }
    deleteRef.current?.close();
    await signOut();
    router.push("/live");
  };

  return (
    <div className="page profile">
      <p className="eyebrow">
        {dorm?.name} · {session?.user.email}
      </p>
      <h1 className="h-page">
        Dein <em>Profil</em>
      </h1>

      <section className="photo-row" aria-labelledby="photo-title">
        <span className="photo-slot">
          <Avatar id={p.id} name={p.first_name} color={colorFor(p.id)} photo={photo} size={96} />
        </span>
        <div className="photo-text">
          <h2 id="photo-title" className="h-small">
            Foto <span className="optional">optional</span>
          </h2>
          <p className="hint">
            Ohne Foto zeigen wir deine Initiale. Fotos erscheinen nie auf der Pinnwand. Mit dem Hochladen willigst du ein,
            dass deine Runde es sehen darf – entfernen kannst du es jederzeit.
          </p>
          <div className="photo-actions">
            <button
              type="button"
              className="btn btn-ghost btn-small"
              onClick={() => fileRef.current?.click()}
              aria-disabled={uploading}
            >
              <Icon name="camera" size={18} />
              {uploading ? "Wird hochgeladen …" : p.photo_path ? "Foto ändern" : "Foto hinzufügen"}
            </button>
            {p.photo_path && (
              <button type="button" className="link-btn" onClick={() => void removePhoto()}>
                Foto entfernen
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={onPhoto} aria-label="Foto auswählen" />
          {errors.photo && (
            <p className="field-error" role="alert">
              {errors.photo}
            </p>
          )}
        </div>
      </section>

      <div className="form">
        <div className="field-row">
          <div className="field">
            <label htmlFor="pf-name">Vorname</label>
            <input
              id="pf-name"
              value={name}
              maxLength={30}
              onChange={(e) => setName(e.target.value)}
              autoComplete="given-name"
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "pf-name-error" : undefined}
            />
            {errors.name && (
              <p id="pf-name-error" className="field-error">
                {errors.name}
              </p>
            )}
          </div>
          <div className="field field-age">
            <label htmlFor="pf-age">
              Alter <span className="optional">optional</span>
            </label>
            <input
              id="pf-age"
              inputMode="numeric"
              maxLength={2}
              value={age}
              onChange={(e) => setAge(e.target.value.replace(/\D/g, ""))}
              aria-invalid={!!errors.age}
              aria-describedby={errors.age ? "pf-age-error" : undefined}
            />
            {errors.age && (
              <p id="pf-age-error" className="field-error">
                {errors.age}
              </p>
            )}
          </div>
        </div>

        <fieldset className="field hobby-field">
          <legend>
            Hobbys <span className="optional">bis zu {MAX_HOBBIES}</span>
          </legend>
          <p className="hint" aria-live="polite">
            {hobbies.length} von {MAX_HOBBIES} gewählt
            {full ? " – entferne eins, um ein anderes zu wählen" : ""}
          </p>
          <div className="chip-row">
            {chips.map((h) => {
              const on = hobbies.includes(h);
              return (
                <button
                  key={h}
                  type="button"
                  className={`chip${on ? " on" : ""}`}
                  aria-pressed={on}
                  aria-disabled={!on && full}
                  onClick={() => toggleHobby(h)}
                >
                  {h}
                </button>
              );
            })}
          </div>
          <div className="inline-add">
            <label htmlFor="pf-hobby" className="sr-only">
              Eigenes Hobby
            </label>
            <input
              id="pf-hobby"
              value={custom}
              maxLength={24}
              onChange={(e) => setCustom(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustom();
                }
              }}
              placeholder="Eigenes Hobby"
              disabled={full}
            />
            <button type="button" className="btn btn-ghost btn-small" onClick={addCustom} aria-disabled={full || !custom.trim()}>
              Hinzufügen
            </button>
          </div>
        </fieldset>

        <div className="switch-list">
          <label className="switch-row">
            <span>
              <strong>Foto erst zeigen, wenn die Runde steht</strong>
              <small>Vorher sehen andere nur deine Initiale.</small>
            </span>
            <input type="checkbox" role="switch" className="switch" checked={later} onChange={(e) => setLater(e.target.checked)} />
          </label>
          <label className="switch-row">
            <span>
              <strong>Alter anzeigen</strong>
              <small>Nur für die Bewohnerinnen deiner Runde.</small>
            </span>
            <input
              type="checkbox"
              role="switch"
              className="switch"
              checked={showAge}
              onChange={(e) => setShowAge(e.target.checked)}
            />
          </label>
        </div>

        <div className="action-block sticky-action">
          <button type="button" className="btn btn-primary btn-block" onClick={() => void save()} aria-disabled={saving || !dirty}>
            {saving ? "Wird gespeichert …" : dirty ? "Änderungen speichern" : "Alles gespeichert"}
          </button>
        </div>
      </div>

      <section className="account" aria-labelledby="account-title">
        <h2 id="account-title" className="h-section">
          Konto
        </h2>
        {blockCount > 0 && (
          <p className="hint">
            Du hast {blockCount === 1 ? "eine Person" : `${blockCount} Personen`} blockiert.{" "}
            <button type="button" className="link-btn" onClick={() => void unblockAll()}>
              Alle aufheben
            </button>
          </p>
        )}
        <button type="button" className="btn btn-ghost btn-block" onClick={() => void exportData()}>
          Meine Daten herunterladen
        </button>
        <button type="button" className="btn btn-ghost btn-block" onClick={() => void signOut().then(() => router.push("/live"))}>
          Abmelden
        </button>
        <button
          type="button"
          className="link-btn center danger"
          onClick={() => {
            deleteRef.current?.showModal();
            deleteCancelRef.current?.focus();
          }}
        >
          Konto löschen
        </button>
      </section>

      <LegalLinks />

      <dialog ref={deleteRef} className="dialog" aria-labelledby="del-title" aria-describedby="del-desc">
        <h2 id="del-title">Konto wirklich löschen?</h2>
        <p id="del-desc">
          Dein Profil, dein Foto, deine Pläne und Nachrichten werden endgültig gelöscht. Offene Plätze in deinen Runden
          werden wieder frei.
        </p>
        <div className="dialog-actions">
          <button ref={deleteCancelRef} type="button" className="btn btn-ghost" onClick={() => deleteRef.current?.close()}>
            Abbrechen
          </button>
          <button type="button" className="btn btn-danger" onClick={() => void deleteAccount()}>
            Ja, löschen
          </button>
        </div>
      </dialog>
    </div>
  );
}
