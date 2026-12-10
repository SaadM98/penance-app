"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useState } from "react";
import { supabaseEnv } from "@/lib/supabase/env";

interface Stats {
  courts: number;
  players: number;
}

/** Fetches the two public totals. Returns null on any failure so the badge just hides (never fake numbers). */
async function fetchStats(): Promise<Stats | null> {
  try {
    const { url, anonKey } = supabaseEnv();
    const res = await fetch(`${url}/rest/v1/rpc/public_stats`, {
      method: "POST",
      headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}`, "Content-Type": "application/json" },
      body: "{}",
    });
    if (!res.ok) return null;
    const d = (await res.json()) as Partial<Stats>;
    return typeof d.courts === "number" && typeof d.players === "number" ? { courts: d.courts, players: d.players } : null;
  } catch {
    return null;
  }
}

function Count({ to }: { to: number }) {
  const value = useMotionValue(0);
  const shown = useTransform(value, (v) => Math.round(v).toLocaleString());
  useEffect(() => {
    const controls = animate(value, to, { duration: 1.2, ease: "easeOut" });
    return () => controls.stop();
  }, [to, value]);
  return <motion.span>{shown}</motion.span>;
}

/** "N courts opened · N players on trial" badge for the top of the hero. Importer: components/Hero.tsx. */
export function StatsCounter() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    let active = true;
    void fetchStats().then((s) => {
      if (active) setStats(s);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!stats) return null;
  return (
    <p
      aria-label={`${stats.courts} courtrooms opened by ${stats.players} players`}
      className="cartoon-card mb-4 inline-flex rotate-1 flex-wrap items-center gap-x-3 bg-teal px-4 py-1 text-sm font-bold uppercase tracking-widest"
    >
      <span>
        🏛️ <Count to={stats.courts} /> {stats.courts === 1 ? "court" : "courts"} opened
      </span>
      <span aria-hidden="true">·</span>
      <span>
        😎 <Count to={stats.players} /> {stats.players === 1 ? "player" : "players"} on trial
      </span>
    </p>
  );
}
