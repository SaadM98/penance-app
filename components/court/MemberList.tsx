"use client";

import { useState } from "react";
import type { Member } from "@/lib/types";
import { ShareCard } from "./ShareCard";

/** Compact one-row roster with an Invite toggle; used once the court has 2+ players. */
export function PlayersBar({ members, meId, code }: { members: Member[]; meId: string; code: string }) {
  const [inviteOpen, setInviteOpen] = useState(false);
  return (
    <section aria-label="Players" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        {members.map((m, i) => (
          <span
            key={m.id}
            className={`flex items-center gap-2 rounded-full border-4 border-ink px-3 py-1 shadow-[3px_3px_0_var(--ink)] ${COLORS[i % COLORS.length]}`}
          >
            <span className="text-xl" aria-hidden="true">
              {m.emoji}
            </span>
            <span className="font-bold">
              {m.role === "owner" ? "👑 " : ""}
              {m.nickname}
              {m.id === meId ? " (you)" : ""}
              {m.role === "owner" ? <span className="sr-only"> (court owner)</span> : null}
            </span>
          </span>
        ))}
        <button
          type="button"
          onClick={() => setInviteOpen((o) => !o)}
          aria-expanded={inviteOpen}
          className="rounded-full border-4 border-dashed border-ink bg-white px-3 py-1 font-bold"
        >
          {inviteOpen ? "Close" : "+ Invite"}
        </button>
      </div>
      {inviteOpen ? <ShareCard code={code} /> : null}
    </section>
  );
}

const TILTS = ["-rotate-3", "rotate-2", "-rotate-1", "rotate-3"];
const COLORS = ["bg-mustard", "bg-teal", "bg-white", "bg-tomato/30"];

export function MemberList({ members, meId }: { members: Member[]; meId: string }) {
  return (
    <section aria-labelledby="members-heading" className="cartoon-card p-5">
      <h2 id="members-heading" className="display text-3xl">
        The Accused ({members.length})
      </h2>
      <ul className="mt-4 flex flex-wrap gap-3">
        {members.map((m, i) => (
          <li
            key={m.id}
            className={`flex items-center gap-2 rounded-full border-4 border-ink px-4 py-2 shadow-[3px_3px_0_var(--ink)] ${TILTS[i % TILTS.length]} ${COLORS[i % COLORS.length]}`}
          >
            <span className="text-2xl" aria-hidden="true">
              {m.emoji}
            </span>
            <span>
              {m.role === "owner" ? "👑 " : ""}
              {m.nickname}
              {m.id === meId ? " (you)" : ""}
              {m.role === "owner" ? <span className="sr-only"> (court owner)</span> : null}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
