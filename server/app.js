import express from 'express';
import cookieParser from 'cookie-parser';
import { randomUUID, randomInt } from 'node:crypto';

import { getDb, mutate, load, backend } from './store.js';
import { issueToken, setSessionCookie, clearSessionCookie, readToken } from './auth.js';
import { computeAssignment } from './draw.js';

// ---- credentials ------------------------------------------------------------
// Each player gets a 6-digit numeric PIN the admin generates and hands out
// privately. Login = pick your name + enter your PIN. The admin logs in with
// SANTA_ADMIN_CODE (PIN-only). No clickable auto-login links anywhere, so
// nobody can "accidentally open" someone else's account.
function genPin() {
  return String(randomInt(0, 1_000_000)).padStart(6, '0');
}
function uniquePin(db) {
  let c;
  do {
    c = genPin();
  } while (db.participants.some((p) => p.pin === c));
  return c;
}
const normPin = (s) => String(s ?? '').trim().replace(/\s|-/g, '');

// ---- helpers ----------------------------------------------------------------
const clean = (s, max = 200) => String(s ?? '').trim().slice(0, max);
const findById = (id) => getDb().participants.find((p) => p.id === id);
const isEligible = (p) => !!p && !p.excluded && !p.isAdmin;

function readiness() {
  const db = getDb();
  const included = db.participants.filter((p) => !p.isAdmin && !p.excluded);
  const eligibleCount = db.participants.filter(isEligible).length;
  const ready = db.config.status === 'collecting' && eligibleCount >= 2;
  return {
    total: db.participants.filter((p) => !p.isAdmin).length,
    included: included.length,
    excluded: db.participants.filter((p) => !p.isAdmin && p.excluded).length,
    eligible: eligibleCount,
    ready,
  };
}

function publicConfig() {
  const c = getDb().config;
  return {
    eventName: c.eventName,
    budgetCap: c.budgetCap,
    currency: c.currency,
    status: c.status,
    drawnAt: c.drawnAt,
    excludeSameTeam: c.excludeSameTeam,
  };
}

function phaseFor(p) {
  const status = getDb().config.status;
  if (status === 'collecting') return 'waiting';
  if (!isEligible(p) || !p.assignedTo) return 'not-in-draw';
  return p.revealed ? 'revealed' : 'reveal-ready';
}

function mePayload(p) {
  return {
    id: p.id,
    name: p.name,
    team: p.team || '',
    isAdmin: !!p.isAdmin,
    excluded: !!p.excluded,
    revealed: !!p.revealed,
    phase: phaseFor(p),
  };
}

function newParticipant({ name, team = '', isAdmin = false, excluded = false, pin }) {
  return {
    id: randomUUID(),
    name,
    team,
    pin,
    isAdmin,
    excluded,
    assignedTo: null,
    revealed: false,
    createdAt: new Date().toISOString(),
  };
}

let adminPinShown = '';
export async function ensureAdmin() {
  if (getDb().participants.some((p) => p.isAdmin)) return;
  const pin = normPin(process.env.SANTA_ADMIN_CODE || genPin());
  await mutate((d) => {
    if (!d.participants.some((p) => p.isAdmin))
      d.participants.push(newParticipant({ name: 'Event Admin', isAdmin: true, excluded: true, pin }));
  });
  adminPinShown = pin;
}
export function startupInfo() {
  return { backend, adminCode: adminPinShown };
}

// ---- app --------------------------------------------------------------------
const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// Refresh the store from the backend before every API request, then make sure an admin exists.
app.use('/api', async (req, res, next) => {
  try {
    await load();
    await ensureAdmin();
    next();
  } catch (e) {
    console.error('store error', e);
    res.status(500).json({ error: 'Storage is unavailable right now. Please try again.' });
  }
});

function auth(req, res, next) {
  const tok = readToken(req);
  const p = tok && findById(tok.id);
  if (!p) return res.status(401).json({ error: 'Not signed in.' });
  req.user = p;
  next();
}
function adminOnly(req, res, next) {
  if (!req.user?.isAdmin) return res.status(403).json({ error: 'Admin only.' });
  next();
}

app.get('/api/status', (req, res) => {
  res.json({ config: publicConfig(), progress: readiness() });
});

// Public roster for the login name-picker (names only — never PINs).
app.get('/api/roster', (req, res) => {
  const list = getDb().participants
    .filter((p) => !p.isAdmin && !p.excluded)
    .map((p) => ({ id: p.id, name: p.name, team: p.team || '' }))
    .sort((a, b) => a.name.localeCompare(b.name));
  res.json({ roster: list });
});

// Login: players send { id, pin } (name picked + PIN). Admin sends { pin } only.
app.post('/api/auth/login', (req, res) => {
  const pin = normPin(req.body.pin ?? req.body.code);
  if (!pin) return res.status(400).json({ error: 'Enter your PIN.' });
  const db = getDb();
  let p;
  if (req.body.id) {
    p = findById(req.body.id);
    if (!p || p.pin !== pin)
      return res.status(401).json({ error: "That PIN doesn't match. Check the one the organiser sent you." });
  } else {
    p = db.participants.find((x) => x.pin === pin);
    if (!p) return res.status(401).json({ error: "That PIN didn't match anyone. Check with the organiser." });
  }
  if (p.excluded && !p.isAdmin)
    return res.status(403).json({ error: 'You are not in this round. Check with the organiser.' });
  const token = issueToken(p);
  setSessionCookie(res, token);
  res.json({ me: mePayload(p) });
});

app.post('/api/auth/logout', (req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.get('/api/me', auth, (req, res) => {
  res.json({ me: mePayload(req.user), config: publicConfig(), progress: readiness() });
});

// ---- admin ------------------------------------------------------------------
app.get('/api/admin/overview', auth, adminOnly, (req, res) => {
  const list = getDb().participants
    .filter((p) => !p.isAdmin)
    .map((p) => ({
      id: p.id,
      name: p.name,
      team: p.team || '',
      pin: p.pin,
      excluded: !!p.excluded,
      revealed: !!p.revealed,
    }));
  res.json({ config: getDb().config, progress: readiness(), participants: list, forced: getDb().config.forced || [] });
});

// Pin specific matches (giver -> receiver). The rest of the draw randomises around them.
app.put('/api/admin/forced', auth, adminOnly, async (req, res) => {
  if (getDb().config.status === 'drawn')
    return res.status(409).json({ error: 'Fixed matches are locked after the draw.' });
  const incoming = Array.isArray(req.body.forced) ? req.body.forced : [];
  const valid = [];
  const givers = new Set();
  const giftees = new Set();
  for (const f of incoming) {
    const g = findById(f?.giverId);
    const r = findById(f?.gifteeId);
    if (!g || !r || g.isAdmin || r.isAdmin || g.excluded || r.excluded) continue;
    if (g.id === r.id) return res.status(400).json({ error: `${g.name} can't be their own Santa.` });
    if (givers.has(g.id)) return res.status(400).json({ error: `${g.name} is pinned to two people.` });
    if (giftees.has(r.id)) return res.status(400).json({ error: `Two people are pinned to gift ${r.name}.` });
    givers.add(g.id);
    giftees.add(r.id);
    valid.push({ giverId: g.id, gifteeId: r.id });
  }
  await mutate((d) => { d.config.forced = valid; });
  res.json({ ok: true, forced: getDb().config.forced || [] });
});

app.post('/api/admin/participants', auth, adminOnly, async (req, res) => {
  if (getDb().config.status === 'drawn')
    return res.status(409).json({ error: 'Cannot add participants after the draw.' });
  const raw = Array.isArray(req.body.people) ? req.body.people : [req.body];
  const created = [];
  await mutate((d) => {
    for (const person of raw) {
      const name = clean(person?.name, 60);
      if (!name) continue;
      const team = clean(person?.team, 60);
      if (
        d.participants.some(
          (p) =>
            !p.isAdmin &&
            p.name.toLowerCase() === name.toLowerCase() &&
            (p.team || '').toLowerCase() === team.toLowerCase()
        )
      )
        continue;
      const p = newParticipant({ name, team, pin: uniquePin(d) });
      d.participants.push(p);
      created.push({ id: p.id, name: p.name, team: p.team, pin: p.pin });
    }
  });
  res.json({ created, progress: readiness() });
});

app.delete('/api/admin/participant/:id', auth, adminOnly, async (req, res) => {
  if (getDb().config.status === 'drawn')
    return res.status(409).json({ error: 'Cannot remove participants after the draw.' });
  const target = findById(req.params.id);
  if (!target) return res.status(404).json({ error: 'Participant not found.' });
  if (target.isAdmin) return res.status(400).json({ error: 'The admin account cannot be removed.' });
  await mutate((d) => {
    d.participants = d.participants.filter((p) => p.id !== req.params.id);
    d.config.forced = (d.config.forced || []).filter(
      (f) => f.giverId !== req.params.id && f.gifteeId !== req.params.id
    );
  });
  res.json({ progress: readiness() });
});

// Regenerate a player's PIN (e.g. if they lost it or someone else claimed by mistake).
app.post('/api/admin/participant/:id/reset-pin', auth, adminOnly, async (req, res) => {
  if (getDb().config.status === 'drawn')
    return res.status(409).json({ error: 'PINs are locked after the draw.' });
  const target = findById(req.params.id);
  if (!target || target.isAdmin) return res.status(404).json({ error: 'Participant not found.' });
  let fresh;
  await mutate((d) => {
    const p = d.participants.find((x) => x.id === req.params.id);
    if (p) { p.pin = uniquePin(d); fresh = p.pin; }
  });
  res.json({ ok: true, pin: fresh });
});

app.put('/api/admin/config', auth, adminOnly, async (req, res) => {
  if (getDb().config.status === 'drawn')
    return res.status(409).json({ error: 'Config is locked after the draw.' });
  const b = req.body || {};
  await mutate((d) => {
    if (typeof b.eventName === 'string') d.config.eventName = clean(b.eventName, 80);
    if (typeof b.budgetCap === 'string') d.config.budgetCap = clean(b.budgetCap, 40);
    if (typeof b.excludeSameTeam === 'boolean') d.config.excludeSameTeam = b.excludeSameTeam;
  });
  res.json({ config: getDb().config, progress: readiness() });
});

app.post('/api/admin/participant/:id/exclude', auth, adminOnly, async (req, res) => {
  if (getDb().config.status === 'drawn')
    return res.status(409).json({ error: 'Cannot change participants after the draw.' });
  if (!findById(req.params.id)) return res.status(404).json({ error: 'Participant not found.' });
  const excluded = !!req.body.excluded;
  await mutate((d) => {
    const p = d.participants.find((x) => x.id === req.params.id);
    if (p) p.excluded = excluded;
    if (excluded)
      d.config.forced = (d.config.forced || []).filter(
        (f) => f.giverId !== req.params.id && f.gifteeId !== req.params.id
      );
  });
  res.json({ progress: readiness() });
});

app.post('/api/admin/draw', auth, adminOnly, async (req, res) => {
  const db = getDb();
  if (db.config.status === 'drawn')
    return res.status(409).json({ error: 'The draw has already been run.' });
  const eligible = db.participants.filter(isEligible);
  if (eligible.length < 2)
    return res.status(409).json({ error: 'Add at least 2 players before running the draw.' });
  const eligibleIds = new Set(eligible.map((p) => p.id));
  const forced = {};
  for (const f of db.config.forced || [])
    if (eligibleIds.has(f.giverId) && eligibleIds.has(f.gifteeId)) forced[f.giverId] = f.gifteeId;
  const result = computeAssignment(eligible, { excludeSameTeam: db.config.excludeSameTeam, forced });
  if (!result.ok) return res.status(422).json({ error: result.error });
  await mutate((d) => {
    for (const p of d.participants) p.assignedTo = result.assignment[p.id] || null;
    d.config.status = 'drawn';
    d.config.drawnAt = new Date().toISOString();
  });
  res.json({ ok: true, config: publicConfig(), eligible: eligible.length });
});

app.post('/api/admin/reset-draw', auth, adminOnly, async (req, res) => {
  await mutate((d) => {
    for (const p of d.participants) {
      p.assignedTo = null;
      p.revealed = false;
    }
    d.config.status = 'collecting';
    d.config.drawnAt = null;
  });
  res.json({ ok: true, config: publicConfig() });
});

// ---- reveal -----------------------------------------------------------------
app.get('/api/reveal', auth, (req, res) => {
  const p = findById(req.user.id);
  if (getDb().config.status !== 'drawn')
    return res.status(409).json({ error: 'The draw has not happened yet.' });
  if (!isEligible(p) || !p.assignedTo) return res.json({ inDraw: false });
  const target = findById(p.assignedTo);
  res.json({
    inDraw: true,
    alreadyRevealed: !!p.revealed,
    budgetCap: getDb().config.budgetCap,
    assignee: { name: target.name, team: target.team || '' },
  });
});

app.post('/api/reveal/open', auth, async (req, res) => {
  await mutate((d) => {
    const p = d.participants.find((x) => x.id === req.user.id);
    if (p && p.assignedTo) p.revealed = true;
  });
  res.json({ ok: true });
});

export default app;
