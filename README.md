# Penance

**Pay your debts. Or pay in push-ups.**

Penance is a tiny courtroom for the debts between friends, couples and roommates. File a debt (money or favours),
and an animated cartoon AI **Judge** sentences it, reviews your proof photos, takes your plea bargains, and
mediates couples' disputes. Lighthearted by design: the Judge roasts the situation, never the person.

Live: https://getpenance.vercel.app

## What it does

- **Courts** with no sign-up: open a court, share a 6-character code or QR, friends join in one tap.
- **File a debt**: cash or favours, with a live Docket feed of everything happening in the court.
- **Sentencing**: the Judge cooks up three funny, safe forfeits with fair values to work off the debt.
- **Evidence review**: submit a proof photo; Claude's vision checks it, roasts it, and awards value or rejects it.
- **Plea bargain**: argue with the Judge (up to 5 turns) for a lighter sentence. He grants, denies, or counters.
- **The Mediator** (couples mode): both sides tell their story, the Judge issues a fair, villain-free settlement.
- Forfeits move offered, accepted, submitted, then approved by the creditor. Paid debts get a PAID! stamp and confetti.

## Stack

- Next.js 16 (App Router, React 19, Tailwind 4), deployed on **Vercel**
- **Supabase**: Postgres with row-level security, anonymous auth, Realtime, private Storage bucket for proof photos
- **Claude** (`claude-sonnet-5-5`) via the Anthropic SDK: structured JSON, vision for proof review
- framer-motion for the Judge, canvas-confetti, qrcode.react

All Judge calls run server-side in `app/api/judge/*` (the API key never reaches the browser), with per-IP rate
limiting, timeouts, and in-character error messages.

## Run locally

```bash
npm install
npm run dev
```

Create `.env.local` with:

| Name | Where from |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase publishable key (safe in the browser; RLS protects data) |
| `ANTHROPIC_API_KEY` | console.anthropic.com (server only) |

Database: run `supabase/migrations/001_init.sql` in the Supabase SQL editor, and enable **Anonymous sign-ins**
under Authentication settings.

## Demo script (3 minutes)

1. **Join in seconds**: open a court, show the QR, a second phone scans and joins in one tap.
2. **File a debt**: "Lost the fantasy football bet", $50.
3. **Sentence me!**: the Judge reads the verdict and offers three forfeits.
4. **Plead your case**: argue live; the Judge counters with a task. Hit "Deal!".
5. **Proof**: snap a photo; the Judge reviews and roasts it.
6. **Approve**: the creditor approves; the PAID! stamp and confetti land.
7. **Couples**: flip to a couple court and let the Mediator rule on the wet-towel dispute.

*Not legally binding. Nobody has actually been sentenced. Please do your push-ups anyway.*
