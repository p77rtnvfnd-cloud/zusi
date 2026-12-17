"use client";

import { useCallback, useEffect, useState } from "react";
import { errorText, type FeedRow } from "@/lib/live";
import { supabase } from "@/lib/supabase";

/** Pinnwand laden – auch für die Runden-Übersicht */
export function useFeed() {
  const [rows, setRows] = useState<FeedRow[] | null>(null);
  const [error, setError] = useState("");
  const reload = useCallback(async () => {
    const { data, error: err } = await supabase().rpc("feed");
    if (err) setError(errorText(err));
    else {
      setError("");
      setRows(data as FeedRow[]);
    }
  }, []);
  useEffect(() => {
    void reload();
    const onFocus = () => void reload();
    window.addEventListener("focus", onFocus);
    const t = window.setInterval(() => void reload(), 30000);
    return () => {
      window.removeEventListener("focus", onFocus);
      window.clearInterval(t);
    };
  }, [reload]);
  return { rows, setRows, error, reload };
}
