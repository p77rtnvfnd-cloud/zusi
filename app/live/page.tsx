"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLive } from "@/components/LiveProvider";
import { LegalLinks } from "@/components/Legal";
import { BASE } from "@/lib/base";
import { TERMS_VERSION } from "@/lib/legal";
import { errorText } from "@/lib/live";
import { supabase } from "@/lib/supabase";

export default function LiveStart() {
  const { session, profile, loading, refreshProfile, signOut, showToast } = useLive();
  const router = useRouter();

  useEffect(() => {
    if (!loading && profile) router.replace("/live/entdecken");
  }, [loading, profile, router]);

  if (loading || profile) return null;
  if (!session) return <SignIn />;
  return <Join onJoined={refreshProfile} onSignOut={signOut} showToast={showToast} email={session.user.email ?? ""} />;
}

function SignIn() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const codeRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (step === "code") codeRef.current?.focus();
  }, [step]);

  const sendCode = async (e: FormEvent) => {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setError("Bitte gib eine gültige E-Mail-Adresse ein.");
      emailRef.current?.focus();
      return;
    }
    setBusy(true);
    setError("");
    const { error: err } = await supabase().auth.signInWithOtp({ email: clean, options: { shouldCreateUser: true } });
    setBusy(false);
    if (err) {
      setError(errorText(err));
      return;
    }
    setEmail(clean);
    setStep("code");
  };

  const verify = async (e: FormEvent) => {
    e.preventDefault();
    const token = code.replace(/\D/g, "");
    if (token.length !== 6) {
      setError("Der Code hat 6 Ziffern.");
      codeRef.current?.focus();
      return;
    }
    setBusy(true);
    setError("");
    const { error: err } = await supabase().auth.verifyOtp({ email, token, type: "email" });
    setBusy(false);
    if (err) {
      setError(errorText(err));
      codeRef.current?.focus();
    }
  };

  return (
    <div className="page live-start">
      <section className="invite-note">
        <span className="tape" aria-hidden="true" />
        <h1 className="display">
          Kommst du <em>mit?</em>
        </h1>
        <p className="lead">
          Kleine Pläne zu dritt mit Bewohnerinnen aus deinem Wohnheim. Melde dich mit deiner E-Mail an – du bekommst
          einen Code, kein Passwort.
        </p>
      </section>

      {step === "email" ? (
        <form className="form" onSubmit={sendCode} noValidate>
          <div className="field">
            <label htmlFor="email">E-Mail-Adresse</label>
            <input
              ref={emailRef}
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!error}
              aria-describedby={error ? "login-error" : undefined}
            />
          </div>
          {error && (
            <p id="login-error" className="field-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn btn-primary btn-block" aria-disabled={busy}>
            {busy ? "Code wird gesendet …" : "Code per E-Mail senden"}
          </button>
        </form>
      ) : (
        <form className="form" onSubmit={verify} noValidate>
          <p className="hint">
            Wir haben einen 6-stelligen Code an <strong>{email}</strong> geschickt. Schau auch im Spam-Ordner nach.
          </p>
          <div className="field">
            <label htmlFor="code">Code aus der E-Mail</label>
            <input
              ref={codeRef}
              id="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={7}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="code-input"
              aria-invalid={!!error}
              aria-describedby={error ? "login-error" : undefined}
            />
          </div>
          {error && (
            <p id="login-error" className="field-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn btn-primary btn-block" aria-disabled={busy}>
            {busy ? "Wird geprüft …" : "Anmelden"}
          </button>
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              setStep("email");
              setCode("");
              setError("");
            }}
          >
            Andere E-Mail-Adresse oder neuen Code anfordern
          </button>
        </form>
      )}

      <p className="hint center">
        Nur neugierig? <Link href="/">Demo ohne Anmeldung ansehen</Link>
      </p>
      <LegalLinks />
    </div>
  );
}

function Join({
  onJoined,
  onSignOut,
  showToast,
  email,
}: {
  onJoined: () => Promise<void>;
  onSignOut: () => Promise<void>;
  showToast: (m: string) => void;
  email: string;
}) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [adult, setAdult] = useState(false);
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const refs = {
    code: useRef<HTMLInputElement>(null),
    name: useRef<HTMLInputElement>(null),
    age: useRef<HTMLInputElement>(null),
    adult: useRef<HTMLInputElement>(null),
    terms: useRef<HTMLInputElement>(null),
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (code.trim().length < 4) errs.code = "Bitte gib den Einladungscode deines Wohnheims ein.";
    if (!name.trim()) errs.name = "Wie sollen dich die anderen nennen?";
    const n = age ? Number(age) : null;
    if (n !== null && (!Number.isInteger(n) || n < 18 || n > 99)) errs.age = "Zusi ist erst ab 18.";
    if (!adult) errs.adult = "Bitte bestätige, dass du volljährig bist.";
    if (!terms) errs.terms = "Bitte stimme den Nutzungsbedingungen zu.";
    setErrors(errs);
    const first = (["code", "name", "age", "adult", "terms"] as const).find((k) => errs[k]);
    if (first) {
      refs[first].current?.focus();
      return;
    }
    setBusy(true);
    const { error } = await supabase().rpc("redeem_invite", {
      p_code: code,
      p_first_name: name.trim(),
      p_adult: adult,
      p_terms_version: TERMS_VERSION,
      p_age: n,
    });
    setBusy(false);
    if (error) {
      const msg = errorText(error);
      setErrors({ code: msg });
      refs.code.current?.focus();
      return;
    }
    showToast("Willkommen bei Zusi!");
    await onJoined();
  };

  const err = (k: string) =>
    errors[k] ? (
      <p id={`${k}-error`} className="field-error">
        {errors[k]}
      </p>
    ) : null;

  return (
    <div className="page">
      <p className="eyebrow">Angemeldet als {email}</p>
      <h1 className="h-page">
        Deinem Wohnheim <em>beitreten</em>
      </h1>
      <p className="lead">Den Einladungscode bekommst du über dein Wohnheim, zum Beispiel per Aushang oder Rundmail.</p>

      <form className="form" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="invite">Einladungscode</label>
          <input
            ref={refs.code}
            id="invite"
            autoCapitalize="characters"
            autoComplete="off"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            aria-invalid={!!errors.code}
            aria-describedby={errors.code ? "code-error" : undefined}
          />
          {err("code")}
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="first">Vorname</label>
            <input
              ref={refs.name}
              id="first"
              autoComplete="given-name"
              maxLength={30}
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "name-error" : undefined}
            />
            {err("name")}
          </div>
          <div className="field">
            <label htmlFor="age">
              Alter <span className="optional">optional</span>
            </label>
            <input
              ref={refs.age}
              id="age"
              inputMode="numeric"
              maxLength={2}
              value={age}
              onChange={(e) => setAge(e.target.value.replace(/\D/g, ""))}
              aria-invalid={!!errors.age}
              aria-describedby={errors.age ? "age-error" : undefined}
            />
            {err("age")}
          </div>
        </div>
        <div className="field">
          <label className={`check-row${errors.adult ? " invalid" : ""}`}>
            <input
              ref={refs.adult}
              type="checkbox"
              checked={adult}
              onChange={(e) => setAdult(e.target.checked)}
              aria-invalid={!!errors.adult}
              aria-describedby={errors.adult ? "adult-error" : undefined}
            />
            <span>Ich bin mindestens 18 Jahre alt und wohne in diesem Wohnheim.</span>
          </label>
          {err("adult")}
        </div>
        <div className="field">
          <label className={`check-row${errors.terms ? " invalid" : ""}`}>
            <input
              ref={refs.terms}
              type="checkbox"
              checked={terms}
              onChange={(e) => setTerms(e.target.checked)}
              aria-invalid={!!errors.terms}
              aria-describedby={errors.terms ? "terms-error" : undefined}
            />
            <span>
              Ich stimme den{" "}
              <a href={`${BASE}/nutzungsbedingungen/`} target="_blank" rel="noopener">
                Nutzungsbedingungen
              </a>{" "}
              zu und habe die{" "}
              <a href={`${BASE}/datenschutz/`} target="_blank" rel="noopener">
                Datenschutzerklärung
              </a>{" "}
              gelesen.
            </span>
          </label>
          {err("terms")}
        </div>
        <p className="hint">
          Andere sehen nur deinen Vornamen. Alter, Hobbys und Foto sind freiwillig und nur für deine Runde sichtbar.
        </p>
        <button type="submit" className="btn btn-primary btn-block" aria-disabled={busy}>
          {busy ? "Einen Moment …" : "Beitreten"}
        </button>
        <button type="button" className="link-btn" onClick={() => void onSignOut()}>
          Abmelden
        </button>
      </form>
    </div>
  );
}
