"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  CHAT_REPLIES,
  createInitialState,
  personName,
  seedPlans,
  uid,
} from "@/lib/demo";
import type { ChatMessage, DemoState, Plan } from "@/lib/types";

const STORAGE_KEY = "zusi-demo-v1";
/** Verzögerung, mit der Demo-Personen „antworten“ */
const SIM_DELAY = 1600;

interface DemoContextValue {
  state: DemoState;
  ready: boolean;
  plans: Plan[];
  update: (fn: (s: DemoState) => DemoState) => void;
  reset: () => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

export function systemMessage(text: string): ChatMessage {
  return { id: uid(), from: "system", text, at: new Date().toISOString() };
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(createInitialState);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Laden aus localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DemoState;
        if (parsed && parsed.v === 1) {
          const init = createInitialState();
          setState({ ...init, ...parsed, profile: { ...init.profile, ...(parsed.profile ?? {}) } });
        }
      }
    } catch {
      /* defekter Speicherstand → frische Demo */
    }
    setReady(true);
  }, []);

  // Speichern
  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* Speicher voll oder gesperrt – Demo läuft trotzdem weiter */
    }
  }, [state, ready]);

  const update = useCallback((fn: (s: DemoState) => DemoState) => setState(fn), []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3800);
  }, []);

  const reset = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignorieren */
    }
    setState(createInitialState());
    showToast("Demo wurde zurückgesetzt.");
  }, [showToast]);

  // Simulation: die anderen in der Runde sagen nacheinander zu
  const meeting = state.meeting;
  useEffect(() => {
    if (!ready || !meeting || !meeting.confirmed.includes("me")) return;
    const next = meeting.memberIds.find((id) => !meeting.confirmed.includes(id));
    if (!next) return;
    const t = setTimeout(() => {
      setState((s) => {
        if (!s.meeting || s.meeting.confirmed.includes(next)) return s;
        const confirmed = [...s.meeting.confirmed, next];
        const done = confirmed.length === s.meeting.memberIds.length;
        const msgs = [systemMessage(`${personName(next)} hat zugesagt.`)];
        if (done) msgs.push(systemMessage(`Das Treffen steht – ${confirmed.length} von ${confirmed.length} Zusagen.`));
        return { ...s, meeting: { ...s.meeting, confirmed }, chat: [...s.chat, ...msgs] };
      });
    }, SIM_DELAY);
    return () => clearTimeout(t);
  }, [ready, meeting]);

  // Simulation: Zustimmung zum zweiten Treffen
  const rematch = state.rematch;
  useEffect(() => {
    if (!ready || !rematch || !meeting) return;
    const next = meeting.memberIds.find((id) => !rematch.accepted.includes(id));
    if (!next) return;
    const t = setTimeout(() => {
      setState((s) => {
        if (!s.rematch || !s.meeting || s.rematch.accepted.includes(next)) return s;
        const accepted = [...s.rematch.accepted, next];
        const done = accepted.length === s.meeting.memberIds.length;
        const msgs = [systemMessage(`${personName(next)} ist beim nächsten Treffen dabei.`)];
        if (done) msgs.push(systemMessage(`Zweites Treffen steht – alle ${accepted.length} haben zugestimmt.`));
        return { ...s, rematch: { ...s.rematch, accepted }, chat: [...s.chat, ...msgs] };
      });
    }, SIM_DELAY + 300);
    return () => clearTimeout(t);
  }, [ready, rematch, meeting]);

  // Simulation: Antworten im Gruppenchat
  const pending = state.pendingReplies;
  useEffect(() => {
    if (!ready || pending <= 0 || !meeting) return;
    const t = setTimeout(() => {
      setState((s) => {
        if (s.pendingReplies <= 0 || !s.meeting) return s;
        const others = s.meeting.memberIds.filter((id) => id !== "me");
        const spoken = s.chat.filter((m) => others.includes(m.from)).length;
        const speaker = others[spoken % others.length];
        const lines = CHAT_REPLIES[speaker] ?? CHAT_REPLIES.default;
        const nth = s.chat.filter((m) => m.from === speaker).length;
        const msg: ChatMessage = {
          id: uid(),
          from: speaker,
          text: lines[nth % lines.length],
          at: new Date().toISOString(),
        };
        return { ...s, pendingReplies: s.pendingReplies - 1, chat: [...s.chat, msg] };
      });
    }, SIM_DELAY);
    return () => clearTimeout(t);
  }, [ready, pending, meeting]);

  const plans = useMemo(() => seedPlans(state.start), [state.start]);

  const value = useMemo(
    () => ({ state, ready, plans, update, reset, toast, showToast }),
    [state, ready, plans, update, reset, toast, showToast],
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo(): DemoContextValue {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo muss innerhalb von DemoProvider verwendet werden");
  return ctx;
}

/** Alle Pläne (Demo + eigene) nach ID */
export function usePlanById(id: string | undefined): Plan | undefined {
  const { plans, state } = useDemo();
  if (!id) return undefined;
  return plans.find((p) => p.id === id) ?? state.ownPlans.find((p) => p.id === id);
}
