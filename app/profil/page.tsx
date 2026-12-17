"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { useDemo } from "@/components/DemoStore";
import { initialOf, photoVisible } from "@/components/MeAvatar";
import { Avatar, Icon } from "@/components/ui";
import { DORM, HOBBY_SUGGESTIONS, MAX_HOBBIES } from "@/lib/demo";
import type { Profile } from "@/lib/types";

const PHOTO_MAX = 320;

/** Foto verkleinern, damit es klein in den lokalen Speicher passt */
async function shrinkPhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const out = Math.min(PHOTO_MAX, side);
    const canvas = document.createElement("canvas");
    canvas.width = out;
    canvas.height = out;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no canvas");
    // quadratischer Ausschnitt aus der Mitte
    ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, out, out);
    return canvas.toDataURL("image/jpeg", 0.82);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function ProfilePage() {
  const { state, update, showToast } = useDemo();
  const profile = state.profile;
  const [ageInput, setAgeInput] = useState(profile.age ? String(profile.age) : "");
  const [ageError, setAgeError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [customHobby, setCustomHobby] = useState("");
  const [phase, setPhase] = useState<"before" | "after">("before");
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (patch: Partial<Profile>) => update((s) => ({ ...s, profile: { ...s.profile, ...patch } }));

  const onPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoError("Bitte wähle ein Bild aus.");
      return;
    }
    try {
      set({ photo: await shrinkPhoto(file) });
      setPhotoError("");
      showToast("Foto hinzugefügt – nur auf diesem Gerät gespeichert.");
    } catch {
      setPhotoError("Das Bild konnte nicht gelesen werden. Versuch ein anderes.");
    }
  };

  const onAge = (v: string) => {
    const clean = v.replace(/\D/g, "").slice(0, 2);
    setAgeInput(clean);
    if (!clean) {
      setAgeError("");
      set({ age: null });
      return;
    }
    const n = Number(clean);
    if (n < 18) {
      setAgeError("Zusi ist erst ab 18.");
      return;
    }
    setAgeError("");
    set({ age: n });
  };

  const full = profile.hobbies.length >= MAX_HOBBIES;
  const toggleHobby = (h: string) => {
    if (profile.hobbies.includes(h)) set({ hobbies: profile.hobbies.filter((x) => x !== h) });
    else if (!full) set({ hobbies: [...profile.hobbies, h] });
  };
  const addCustom = () => {
    const h = customHobby.trim();
    if (!h || full) return;
    if (!profile.hobbies.some((x) => x.toLowerCase() === h.toLowerCase())) set({ hobbies: [...profile.hobbies, h] });
    setCustomHobby("");
  };
  const chips = [...HOBBY_SUGGESTIONS, ...profile.hobbies.filter((h) => !HOBBY_SUGGESTIONS.includes(h))];

  const name = profile.name.trim() || "Du";
  const previewPhoto = photoVisible(profile, phase === "after");
  const details = [profile.showAge && profile.age ? String(profile.age) : null, profile.hobbies.join(" · ") || null]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="page profile">
      <p className="eyebrow">Freiwillig – nur der Vorname hilft beim Treffen</p>
      <h1 className="h-page">
        Dein <em>Profil</em>
      </h1>

      <section className="photo-row" aria-labelledby="photo-title">
        <span className="photo-slot">
          <Avatar id="me" size={96} photo={profile.photo} initial={initialOf(profile)} />
        </span>
        <div className="photo-text">
          <h2 id="photo-title" className="h-small">
            Foto <span className="optional">optional</span>
          </h2>
          <p className="hint">Ohne Foto zeigen wir deine Initiale. Fotos erscheinen nie auf den Plan-Zetteln.</p>
          <div className="photo-actions">
            <button type="button" className="btn btn-ghost btn-small" onClick={() => fileRef.current?.click()}>
              <Icon name="camera" size={18} />
              {profile.photo ? "Foto ändern" : "Foto hinzufügen"}
            </button>
            {profile.photo && (
              <button type="button" className="link-btn" onClick={() => set({ photo: null })}>
                Foto entfernen
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={onPhoto} aria-label="Foto auswählen" />
          {photoError && (
            <p className="field-error" role="alert">
              {photoError}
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
              value={profile.name}
              onChange={(e) => set({ name: e.target.value.slice(0, 30) })}
              placeholder="z. B. Lea"
              autoComplete="given-name"
            />
          </div>
          <div className="field field-age">
            <label htmlFor="pf-age">
              Alter <span className="optional">optional</span>
            </label>
            <input
              id="pf-age"
              inputMode="numeric"
              value={ageInput}
              onChange={(e) => onAge(e.target.value)}
              placeholder="z. B. 21"
              aria-invalid={!!ageError}
              aria-describedby={ageError ? "pf-age-error" : undefined}
            />
            {ageError && (
              <p id="pf-age-error" className="field-error">
                {ageError}
              </p>
            )}
          </div>
        </div>

        <fieldset className="field hobby-field">
          <legend>
            Hobbys <span className="optional">bis zu {MAX_HOBBIES}</span>
          </legend>
          <p className="hint" aria-live="polite">
            {profile.hobbies.length} von {MAX_HOBBIES} gewählt
            {full ? " – entferne eins, um ein anderes zu wählen" : ""}
          </p>
          <div className="chip-row">
            {chips.map((h) => {
              const on = profile.hobbies.includes(h);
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
              value={customHobby}
              onChange={(e) => setCustomHobby(e.target.value.slice(0, 24))}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustom();
                }
              }}
              placeholder="Eigenes Hobby"
              disabled={full}
            />
            <button type="button" className="btn btn-ghost btn-small" onClick={addCustom} aria-disabled={full || !customHobby.trim()}>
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
            <input
              type="checkbox"
              role="switch"
              className="switch"
              checked={profile.photoAfterConfirm}
              onChange={(e) => set({ photoAfterConfirm: e.target.checked })}
            />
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
              checked={profile.showAge}
              onChange={(e) => set({ showAge: e.target.checked })}
            />
          </label>
        </div>
      </div>

      <section className="pf-preview" aria-labelledby="preview-title">
        <h2 id="preview-title" className="h-section">
          So sieht dich deine Runde
        </h2>
        <div className="seg" role="radiogroup" aria-label="Zeitpunkt">
          <label className={phase === "before" ? "on" : ""}>
            <input type="radio" name="phase" checked={phase === "before"} onChange={() => setPhase("before")} />
            Vor der Zusage
          </label>
          <label className={phase === "after" ? "on" : ""}>
            <input type="radio" name="phase" checked={phase === "after"} onChange={() => setPhase("after")} />
            Wenn die Runde steht
          </label>
        </div>
        <div className="preview-card">
          <Avatar id="me" size={56} photo={previewPhoto ? profile.photo : null} initial={initialOf(profile)} />
          <span>
            <strong>{name}</strong>
            <small>{details || `Bewohnerin · ${DORM}`}</small>
          </span>
        </div>
        <p className="hint">Gespeichert wird automatisch – in der Demo nur auf diesem Gerät.</p>
      </section>
    </div>
  );
}
