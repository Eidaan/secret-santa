import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../lib/api.js';
import { useApp } from '../lib/store.jsx';
import Layout from '../components/Layout.jsx';
import { Holly } from '../components/Art.jsx';

function parsePeople(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [name, team] = line.split(/[,\t]/).map((s) => (s || '').trim());
      return { name, team: team || '' };
    })
    .filter((p) => p.name);
}

export default function Admin() {
  const { refresh } = useApp();
  const [ov, setOv] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');
  const [confirmDraw, setConfirmDraw] = useState(false);
  const [bulk, setBulk] = useState('');
  const [copied, setCopied] = useState('');
  const [fg, setFg] = useState('');
  const [fr, setFr] = useState('');

  async function load() {
    try {
      setOv(await api.adminOverview());
    } catch (e) {
      setErr(e.message);
    }
  }

  useEffect(() => {
    load();
    const t = setInterval(() => document.visibilityState === 'visible' && load(), 10000);
    return () => clearInterval(t);
  }, []);

  async function action(key, fn) {
    setErr('');
    setBusy(key);
    try {
      await fn();
      await load();
      await refresh();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy('');
    }
  }

  function copy(text, tag) {
    const done = () => {
      setCopied(tag);
      setTimeout(() => setCopied(''), 1500);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => legacyCopy(text) && done());
    } else {
      legacyCopy(text) && done();
    }
  }

  function legacyCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }

  if (!ov)
    return (
      <Layout><p className="muted center" style={{ padding: 60 }}>{err || 'Loading the roster…'}</p></Layout>
    );

  const { config, progress, participants } = ov;
  const drawn = config.status === 'drawn';
  const players = participants; // overview already excludes the admin account
  const canDraw = progress.eligible >= 2;
  const allPins = players
    .filter((p) => !p.excluded)
    .map((p) => `${p.name}${p.team ? ' (' + p.team + ')' : ''}: ${p.pin}`)
    .join('\n');

  const forced = ov.forced || [];
  const nameById = Object.fromEntries(players.map((p) => [p.id, p.name]));
  const selectable = players.filter((p) => !p.excluded);
  const pinnedGivers = new Set(forced.map((f) => f.giverId));
  const pinnedGiftees = new Set(forced.map((f) => f.gifteeId));

  async function addForced() {
    if (!fg || !fr || fg === fr) return;
    const next = [...forced.filter((f) => f.giverId !== fg), { giverId: fg, gifteeId: fr }];
    await action('forced', async () => { await api.adminSetForced(next); setFg(''); setFr(''); });
  }
  function removeForced(giverId) {
    action('forced', () => api.adminSetForced(forced.filter((f) => f.giverId !== giverId)));
  }

  async function addPeople() {
    const people = parsePeople(bulk);
    if (!people.length) return;
    await action('add', async () => {
      await api.adminAddParticipants(people);
      setBulk('');
    });
  }

  const saveConfig = (patch) => action('config', () => api.adminConfig(patch));

  return (
    <Layout>
      <div style={{ maxWidth: 920, margin: '0 auto' }}>
        <div className="row spread wrap" style={{ marginBottom: 6 }}>
          <div>
            <div className="row" style={{ gap: 8 }}><Holly size={22} /><span className="eyebrow">Admin · {config.eventName}</span></div>
            <h1 style={{ marginTop: 8, marginBottom: 0 }}>Game control</h1>
          </div>
        </div>

        {err && <div className="error-note" style={{ marginTop: 16 }}>{err}</div>}

        {/* status strip */}
        <div className="card" style={{ marginTop: 20 }}>
          <div className="grid-2" style={{ gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
            <Stat label="Players" value={progress.included} />
            <Stat label="In the draw" value={progress.eligible} />
            <Stat label="Status" value={drawn ? 'Drawn 🎉' : 'Collecting'} tone={drawn ? 'ok' : 'wait'} />
          </div>

          {!drawn && (
            <>
              <hr className="divider" />
              <div className="row spread wrap" style={{ gap: 12 }}>
                <p className="mb-0 muted">
                  {canDraw
                    ? 'Everyone added? Run the draw whenever you like — it assigns every match at once.'
                    : 'Add at least 2 players to run the draw.'}
                </p>
                <button className="btn btn-gold btn-lg" onClick={() => setConfirmDraw(true)} disabled={busy || !canDraw}>
                  🔓 Run the draw
                </button>
              </div>
            </>
          )}

          {drawn && (
            <>
              <hr className="divider" />
              <div className="row spread wrap" style={{ gap: 12 }}>
                <p className="mb-0">🎄 The draw is done. Everyone can log in with their name + PIN and reveal their match.</p>
                <button className="btn btn-ghost" disabled={busy}
                  onClick={() => { if (confirm('Reset the draw? This clears all matches so you can run it again.')) action('reset', () => api.adminResetDraw()); }}>
                  Reset draw
                </button>
              </div>
            </>
          )}
        </div>

        {/* add participants */}
        {!drawn && (
          <div className="card" style={{ marginTop: 18 }}>
            <h3 className="serif">Add participants</h3>
            <p className="muted" style={{ marginTop: -4 }}>
              One per line. Just a name works — or <code>Name, Team</code> (team lets you avoid same-team
              matches). Each person gets a <strong>6-digit PIN</strong> — send it to them privately.
            </p>
            <textarea
              value={bulk}
              onChange={(e) => setBulk(e.target.value)}
              placeholder={'Riya Sharma, Finance\nAmit Kumar, BD\nRaju (no team is fine)'}
              style={{ minHeight: 110, fontFamily: 'var(--font-ui)' }}
            />
            <div className="row spread wrap" style={{ marginTop: 12, gap: 10 }}>
              <span className="muted" style={{ fontSize: '0.85rem' }}>{parsePeople(bulk).length} ready to add</span>
              <button className="btn btn-primary" onClick={addPeople} disabled={busy === 'add' || !parsePeople(bulk).length}>
                {busy === 'add' ? 'Adding…' : '+ Add to roster'}
              </button>
            </div>
          </div>
        )}

        {/* config */}
        {!drawn && (
          <div className="card" style={{ marginTop: 18 }}>
            <h3 className="serif">Rules</h3>
            <div className="grid-2">
              <label className="field mb-0"><span>Event name</span>
                <input defaultValue={config.eventName} onBlur={(e) => e.target.value !== config.eventName && saveConfig({ eventName: e.target.value })} />
              </label>
              <label className="field mb-0"><span>Budget cap</span>
                <input defaultValue={config.budgetCap} onBlur={(e) => e.target.value !== config.budgetCap && saveConfig({ budgetCap: e.target.value })} />
              </label>
            </div>
            <div style={{ marginTop: 16 }}>
              <Toggle checked={config.excludeSameTeam} onChange={(v) => saveConfig({ excludeSameTeam: v })} label="Don't match people on the same team" />
            </div>
          </div>
        )}

        {/* fixed matches */}
        {!drawn && players.length > 0 && (
          <div className="card" style={{ marginTop: 18 }}>
            <h3 className="serif mb-0">Fixed matches <span className="muted" style={{ fontWeight: 400, fontSize: '0.85rem' }}>· optional</span></h3>
            <p className="muted" style={{ marginTop: 4 }}>
              Pin a specific person to gift a specific person. Everyone else is drawn randomly around these.
              (A fixed match overrides the same-team rule.)
            </p>

            {forced.length > 0 && (
              <div className="stack" style={{ marginBottom: 14 }}>
                {forced.map((f) => (
                  <div key={f.giverId} className="panel row spread" style={{ gap: 10 }}>
                    <span><strong>{nameById[f.giverId] || '—'}</strong> <span className="muted">gives to</span> → <strong>{nameById[f.gifteeId] || '—'}</strong></span>
                    <button className="btn btn-ghost" style={{ padding: '4px 10px', fontSize: '0.8rem', color: 'var(--rose)' }} disabled={busy} onClick={() => removeForced(f.giverId)}>Remove</button>
                  </div>
                ))}
              </div>
            )}

            <div className="row wrap" style={{ gap: 10, alignItems: 'center' }}>
              <select className="name-select" style={{ flex: '1 1 170px' }} value={fg} onChange={(e) => setFg(e.target.value)}>
                <option value="">Who gives…</option>
                {selectable.filter((p) => !pinnedGivers.has(p.id)).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <span className="muted" style={{ flexShrink: 0, fontSize: '0.85rem' }}>→ gives to →</span>
              <select className="name-select" style={{ flex: '1 1 170px' }} value={fr} onChange={(e) => setFr(e.target.value)}>
                <option value="">…whom</option>
                {selectable.filter((p) => !pinnedGiftees.has(p.id) && p.id !== fg).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <button className="btn btn-pine" style={{ flexShrink: 0 }} disabled={busy === 'forced' || !fg || !fr} onClick={addForced}>+ Pin</button>
            </div>
          </div>
        )}

        {/* roster */}
        <div className="card" style={{ marginTop: 18 }}>
          <div className="row spread wrap" style={{ marginBottom: 6, gap: 10 }}>
            <h3 className="serif mb-0">Roster & PINs</h3>
            {players.filter((p) => !p.excluded).length > 0 && (
              <button className="btn btn-gold" style={{ padding: '6px 12px', fontSize: '0.82rem' }} onClick={() => copy(allPins, 'all')}>
                {copied === 'all' ? '✓ Copied' : '⧉ Copy all PINs'}
              </button>
            )}
          </div>
          <p className="muted" style={{ marginTop: 0, fontSize: '0.84rem' }}>
            Send each person their own PIN privately (WhatsApp / Teams DM). They log in with their name + PIN — no links to misclick.
          </p>

          {players.length === 0 && <p className="muted mb-0">No players yet — add them above.</p>}

          <div className="stack">
            {players.map((p) => (
              <div key={p.id} className="panel row spread" style={{ gap: 12, opacity: p.excluded ? 0.55 : 1 }}>
                <div style={{ minWidth: 0 }}>
                  <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                    <strong>{p.name}</strong>
                    {drawn && p.revealed && <span className="tag ok">revealed</span>}
                    {p.excluded && <span className="tag off">excluded</span>}
                  </div>
                  <div className="muted" style={{ fontSize: '0.82rem' }}>{p.team || 'no team'}</div>
                </div>
                <div className="row" style={{ gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  <button className="code-chip" title="Copy PIN" onClick={() => copy(p.pin, p.id)}>
                    <span className="mono">{p.pin}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--gold-deep)' }}>{copied === p.id ? '✓' : '⧉'}</span>
                  </button>
                  {!drawn && (
                    <>
                      <button className="btn btn-ghost" title="Generate a new PIN" style={{ padding: '6px 10px', fontSize: '0.8rem' }} disabled={busy}
                        onClick={() => { if (confirm(`Give ${p.name} a new PIN? The old one stops working.`)) action('pin' + p.id, () => api.adminResetPin(p.id)); }}>
                        New PIN
                      </button>
                      <button className="btn btn-ghost" style={{ padding: '6px 10px', fontSize: '0.8rem' }} disabled={busy}
                        onClick={() => action('ex' + p.id, () => api.adminExclude(p.id, !p.excluded))}>
                        {p.excluded ? 'Include' : 'Exclude'}
                      </button>
                      <button className="btn btn-ghost" style={{ padding: '6px 10px', fontSize: '0.8rem', color: 'var(--rose)' }} disabled={busy}
                        onClick={() => { if (confirm(`Remove ${p.name}?`)) action('del' + p.id, () => api.adminDeleteParticipant(p.id)); }}>
                        Remove
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* draw confirm */}
      <AnimatePresence>
        {confirmDraw && (
          <Modal onClose={() => setConfirmDraw(false)}>
            <div className="center">
              <div style={{ fontSize: 40 }}>🎁</div>
              <h2 className="serif" style={{ marginTop: 6 }}>Run the draw?</h2>
              <p className="muted">
                This assigns everyone their Secret Santa match in one go — each person gives to exactly one
                other, and nobody gets themselves. The {progress.eligible} players in the draw can then
                log in and reveal their match. You can reset and re-run it if needed.
              </p>
              <div className="row" style={{ justifyContent: 'center', marginTop: 10 }}>
                <button className="btn btn-ghost" onClick={() => setConfirmDraw(false)}>Cancel</button>
                <button className="btn btn-gold btn-lg" disabled={busy === 'draw'}
                  onClick={() => action('draw', async () => { await api.adminDraw(); setConfirmDraw(false); })}>
                  {busy === 'draw' ? 'Drawing…' : 'Yes, run the draw'}
                </button>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      <style>{`
        .code-chip { display: inline-flex; align-items: center; gap: 8px; cursor: pointer; background: #fff; border: 1px dashed var(--gold-deep); border-radius: 10px; padding: 7px 12px; }
        .code-chip:hover { background: #fffdf6; }
        .mono { font-family: 'Jost', monospace; letter-spacing: 0.14em; font-weight: 600; color: var(--garnet); }
        .name-select { padding: 10px 12px; border: 1px solid var(--line); border-radius: 10px; background: #fff; font-family: var(--font-ui); font-size: 0.95rem; color: var(--ink); cursor: pointer; }
        .name-select:focus { outline: none; border-color: var(--gold-deep); }
      `}</style>
    </Layout>
  );
}

function Stat({ label, value, tone }) {
  return (
    <div>
      <div className="eyebrow">{label}</div>
      <div className="serif" style={{ fontSize: '1.7rem', color: tone === 'ok' ? 'var(--pine)' : tone === 'wait' ? 'var(--coral-deep)' : 'var(--ink)' }}>{value}</div>
    </div>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <label className="row" style={{ gap: 10, cursor: 'pointer' }}>
      <span onClick={() => onChange(!checked)} style={{ width: 42, height: 24, borderRadius: 999, background: checked ? 'var(--pine)' : 'var(--line)', position: 'relative', transition: 'background .15s', flexShrink: 0 }}>
        <span style={{ position: 'absolute', top: 3, left: checked ? 21 : 3, width: 18, height: 18, borderRadius: '50%', background: '#fff', transition: 'left .15s', boxShadow: '0 1px 3px rgba(0,0,0,.25)' }} />
      </span>
      <span style={{ fontSize: '0.9rem' }}>{label}</span>
    </label>
  );
}

function Modal({ children, onClose }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
      style={{ position: 'fixed', inset: 0, background: 'rgba(20,12,8,0.5)', backdropFilter: 'blur(3px)', display: 'grid', placeItems: 'center', zIndex: 50, padding: 20 }}>
      <motion.div initial={{ scale: 0.92, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.92, y: 12 }} transition={{ type: 'spring', stiffness: 300, damping: 24 }}
        className="card foil" style={{ maxWidth: 440, width: '100%' }} onClick={(e) => e.stopPropagation()}>
        {children}
      </motion.div>
    </motion.div>
  );
}
