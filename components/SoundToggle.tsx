"use client";

import { useSyncExternalStore } from "react";
import { isMuted, playGavel, setMuted, subscribeMuted } from "@/lib/sound";

/** Floating mute switch for the synthesized sound effects. Importer: app/layout.tsx. */
export function SoundToggle() {
  const muted = useSyncExternalStore(subscribeMuted, isMuted, () => true);

  function toggle() {
    const next = !muted;
    setMuted(next);
    if (!next) playGavel();
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={!muted}
      aria-label={muted ? "Turn sound effects on" : "Mute sound effects"}
      className="fixed bottom-4 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full border-4 border-ink bg-mustard text-2xl shadow-[3px_3px_0_var(--ink)]"
    >
      <span aria-hidden="true">{muted ? "🔇" : "🔊"}</span>
    </button>
  );
}
