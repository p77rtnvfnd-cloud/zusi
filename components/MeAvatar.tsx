"use client";

import type { Profile } from "@/lib/types";
import { useDemo } from "./DemoStore";
import { Avatar } from "./ui";

/** Darf die Runde mein Foto sehen? Ohne Foto nie; mit Schalter erst, wenn die Runde steht. */
export function photoVisible(profile: Profile, groupStands: boolean): boolean {
  if (!profile.photo) return false;
  return !profile.photoAfterConfirm || groupStands;
}

export function initialOf(profile: Profile): string {
  return profile.name.trim().charAt(0).toUpperCase();
}

/** Eigener Avatar – zeigt Foto nur, wenn die Regel es erlaubt */
export function MeAvatar({ size = 40, groupStands }: { size?: number; groupStands: boolean }) {
  const { state } = useDemo();
  const p = state.profile;
  return <Avatar id="me" size={size} photo={photoVisible(p, groupStands) ? p.photo : null} initial={initialOf(p)} />;
}
