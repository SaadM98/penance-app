"use client";

import { useEffect, useId, useState } from "react";
import { randomItem, randomNickname } from "@/lib/nicknames";
import { COURT_EMOJIS } from "./emojis";

interface ProfileFieldsProps {
  nickname: string;
  emoji: string;
  onNickname: (value: string) => void;
  onEmoji: (value: string) => void;
}

export const inputClass =
  "w-full rounded-xl border-4 border-ink bg-white px-4 py-3 text-lg focus:outline-none focus-visible:ring-4 focus-visible:ring-teal";

/** Nickname input + emoji sticker picker, shared by every court entry form. */
export function ProfileFields({ nickname, emoji, onNickname, onEmoji }: ProfileFieldsProps) {
  const nickId = useId();
  const [pickerOpen, setPickerOpen] = useState(false);

  // One-tap join: start with a silly default so the form is already valid. Runs once, on mount.
  useEffect(() => {
    if (!nickname) {
      onNickname(randomNickname());
      onEmoji(randomItem(COURT_EMOJIS));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function shuffle() {
    onNickname(randomNickname());
    onEmoji(randomItem(COURT_EMOJIS));
  }

  return (
    <>
      <div>
        <div className="mb-1 flex items-center justify-between">
          <label htmlFor={nickId} className="text-sm uppercase tracking-widest">
            Your courtroom nickname
          </label>
          <button type="button" onClick={shuffle} className="rounded-full border-4 border-ink bg-white px-3 py-0.5 text-sm font-bold">
            🎲 Shuffle
          </button>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPickerOpen((o) => !o)}
            aria-expanded={pickerOpen}
            aria-label={`Your sticker is ${emoji}. Tap to change it`}
            className="flex h-[3.4rem] w-[3.4rem] shrink-0 items-center justify-center rounded-xl border-4 border-ink bg-mustard text-3xl shadow-[3px_3px_0_var(--ink)]"
          >
            <span aria-hidden="true">{emoji}</span>
          </button>
          <input
            id={nickId}
            value={nickname}
            onChange={(e) => onNickname(e.target.value)}
            maxLength={20}
            required
            autoComplete="nickname"
            placeholder="e.g. Sir Owes-a-Lot"
            className={inputClass}
          />
        </div>
        {pickerOpen ? (
          <fieldset className="mt-3">
            <legend className="sr-only">Pick your sticker</legend>
            <div className="flex flex-wrap gap-2">
              {COURT_EMOJIS.map((e) => (
                <label
                  key={e}
                  className={`flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl border-4 border-ink text-2xl has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-teal ${
                    emoji === e ? "-rotate-6 bg-mustard shadow-[3px_3px_0_var(--ink)]" : "bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="emoji"
                    value={e}
                    checked={emoji === e}
                    onChange={() => {
                      onEmoji(e);
                      setPickerOpen(false);
                    }}
                    className="sr-only"
                  />
                  <span aria-hidden="true">{e}</span>
                  <span className="sr-only">Sticker {e}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}
      </div>
    </>
  );
}
