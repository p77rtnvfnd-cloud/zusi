"use client";

import type { Session } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Dorm, LiveProfile } from "@/lib/live";
import { LIVE_CONFIGURED, supabase } from "@/lib/supabase";

interface LiveContextValue {
  configured: boolean;
  loading: boolean;
  session: Session | null;
  profile: LiveProfile | null;
  dorm: Dorm | null;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
  toast: string | null;
  showToast: (msg: string) => void;
}

const LiveContext = createContext<LiveContextValue | null>(null);

export function LiveProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(LIVE_CONFIGURED);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<LiveProfile | null>(null);
  const [dorm, setDorm] = useState<Dorm | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadProfile = useCallback(async (s: Session | null) => {
    if (!s) {
      setProfile(null);
      setDorm(null);
      return;
    }
    const db = supabase();
    const { data } = await db.from("profiles").select("*").eq("id", s.user.id).maybeSingle();
    setProfile((data as LiveProfile) ?? null);
    if (data) {
      const { data: d } = await db.from("dorms").select("*").eq("id", data.dorm_id).maybeSingle();
      setDorm((d as Dorm) ?? null);
    } else setDorm(null);
  }, []);

  useEffect(() => {
    if (!LIVE_CONFIGURED) return;
    const db = supabase();
    let alive = true;
    db.auth.getSession().then(async ({ data }) => {
      if (!alive) return;
      setSession(data.session);
      await loadProfile(data.session);
      if (alive) setLoading(false);
    });
    const { data: sub } = db.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") void loadProfile(s);
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const refreshProfile = useCallback(() => loadProfile(session), [loadProfile, session]);

  const signOut = useCallback(async () => {
    await supabase().auth.signOut();
    setSession(null);
    setProfile(null);
    setDorm(null);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3800);
  }, []);

  const value = useMemo(
    () => ({ configured: LIVE_CONFIGURED, loading, session, profile, dorm, refreshProfile, signOut, toast, showToast }),
    [loading, session, profile, dorm, refreshProfile, signOut, toast, showToast],
  );
  return <LiveContext.Provider value={value}>{children}</LiveContext.Provider>;
}

export function useLive(): LiveContextValue {
  const v = useContext(LiveContext);
  if (!v) throw new Error("useLive außerhalb von LiveProvider");
  return v;
}

/** Signierte, kurzlebige Foto-Adressen – die Datenbank entscheidet, wer welches Foto sehen darf */
export function usePhotoUrls(paths: (string | null | undefined)[]): Record<string, string> {
  const [urls, setUrls] = useState<Record<string, string>>({});
  const key = paths.filter(Boolean).sort().join("|");
  useEffect(() => {
    const list = key ? key.split("|") : [];
    if (!list.length || !LIVE_CONFIGURED) return;
    let alive = true;
    supabase()
      .storage.from("avatars")
      .createSignedUrls(list, 3600)
      .then(({ data }) => {
        if (!alive || !data) return;
        const next: Record<string, string> = {};
        for (const d of data) if (d.path && d.signedUrl) next[d.path] = d.signedUrl;
        setUrls(next);
      });
    return () => {
      alive = false;
    };
  }, [key]);
  return urls;
}
