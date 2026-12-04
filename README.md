# 🎄 Dimexon Secret Santa

A simple internal engagement app for the organisation's Secret Santa. The **admin** adds everyone to
the roster; the app gives each person a **6-digit PIN**, which the admin shares privately. Each person
logs in with **their name + PIN** (no email needed — works for staff without a company email too),
waits, and once the admin runs the draw, logs back in to **unwrap** the name they're gifting —
lucky-draw style, with a little celebration. No wishlists, no links to misclick — just the draw.

Non-AI web app (Tier A). No LLM, no AI gateway needed — plain Node + static React.

## How it works

0. **Setup** — the admin logs in with the **admin code** (`SANTA_ADMIN_CODE`, or auto-generated and
   printed to the server log on first boot) via the *Organiser login*, adds the roster (paste names;
   team optional). Each person gets a 6-digit PIN.
1. **Share PINs** — the admin sends each person their own PIN **privately** (WhatsApp / Teams DM).
   Because login needs the name **and** the matching PIN, nobody can open someone else's account.
2. **Collecting** — people log in (name + PIN) and land in a waiting room. Nothing to fill in.
3. **Draw** — when the roster is final, the admin clicks **Run the draw**. Matches are computed
   **once**, server-side, as a fair derangement: nobody gets themselves, each person gives to exactly
   one other and receives from exactly one (same-team pairs excluded if that rule is on). The reveal
   animation is theatre over an already-decided, guaranteed-valid result.
4. **Reveal** — each person logs in → opens their gift → sees the **name** (and team) they're gifting,
   plus the budget. Receivers never learn who their own Santa is.

### Admin can
- Add participants in bulk (one per line; `Name` or `Name, Team`) — each gets a 6-digit PIN.
- Copy PINs (per person, or **Copy all PINs**) to send privately; generate a **New PIN** for anyone
  who lost theirs (the old one stops working); exclude or remove anyone.
- Set the event name, **budget cap** and same-team exclusion.
- **Run the draw** once ≥2 players are in; **Reset draw** to clear matches and run it again.

The admin is an ops-only account (not in the draw). Log in with `SANTA_ADMIN_CODE` via *Organiser
login*. If the admin also wants to play, add themselves to the roster as a normal participant.

## Tech
- **Backend:** Node + Express (ESM), JWT cookie session. **Pluggable store** — a local JSON file by
  default, or **Upstash Redis** when `UPSTASH_REDIS_REST_URL`/`_TOKEN` are set (used on serverless).
- **Frontend:** Vite + React, framer-motion, canvas-confetti. Dimexon brand (Cormorant Garamond +
  Jost, coral/gold palette, Beam mark) dressed for Christmas.
- Zero native modules → trivial to deploy (local, Vercel serverless, or a plain Node host).

## Run locally

```bash
# 1. install (root installs the server)
npm install

# 2a. production-style: build the SPA and serve everything on one port
npm run build:web
npm start
#   → http://localhost:4190

# 2b. or dev with hot reload (two terminals)
npm run dev:server          # API on :4190
npm --prefix web run dev    # UI on :5190 (proxies /api to :4190)
```

## Deploy

### Vercel + Upstash Redis (free, fastest)
Serverless, so state lives in Upstash Redis (the file store won't persist on Vercel).

1. **Create a free Redis DB** at <https://console.upstash.com> → open it → copy the **REST URL**
   and **REST TOKEN** (the two `UPSTASH_REDIS_REST_*` values).
2. **Deploy** — from this folder run `npx vercel` (or push to GitHub and "Import" it on vercel.com).
   `vercel.json` already wires the static SPA + the `/api` serverless function.
3. **Set env vars** (Vercel → Project → Settings → Environment Variables), then redeploy:
   - `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` — from step 1
   - `SANTA_ADMIN_CODE` — your admin login code (pick anything, e.g. `SANTA-2026`)
   - `SANTA_JWT_SECRET` — any long random string
   - `SANTA_SECURE_COOKIE` — `1`
4. Open the URL, *Organiser login* with your `SANTA_ADMIN_CODE`, add the roster, send PINs. Done.

To wipe for the real event: delete the `santa:db` key in the Upstash console (or just remove the
test players in the admin panel).

### Dimexon on-prem (keeps data in-house)
Single Node process, one port — fits `/opt/secret-santa/` on **192.168.10.4** behind nginx, run as a
systemd unit. Leave the Upstash vars blank to use the local file store; set `PORT`, `SANTA_JWT_SECRET`,
`SANTA_SECURE_COOKIE=1`, `SANTA_ADMIN_CODE`. State lives in `server/data/db.json` — back it up / mount
a volume. Build: `npm install && npm run build:web`, then `npm start`. Register in Pulse as Tier-A (non-AI).
