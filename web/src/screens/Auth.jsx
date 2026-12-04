import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../lib/store.jsx';
import { api } from '../lib/api.js';
import Layout from '../components/Layout.jsx';
import { HeroScene, SantaCharacter, Holly, GoldDivider } from '../components/Art.jsx';

export default function Auth() {
  const { config, progress, setAuth, refresh } = useApp();
  const [roster, setRoster] = useState([]);
  const [id, setId] = useState('');
  const [pin, setPin] = useState('');
  const [adminMode, setAdminMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const drawn = config?.status === 'drawn';

  useEffect(() => {
    api.roster().then((d) => setRoster(d.roster || [])).catch(() => {});
  }, []);

  async function submit(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const payload = adminMode ? { pin } : { id, pin };
      const { me } = await api.login(payload);
      setAuth(me);
      await refresh();
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setBusy(false);
    }
  }

  const canSubmit = pin.trim().length >= 4 && (adminMode || id);

  return (
    <Layout>
      <div className="auth-grid">
        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: 'easeOut' }}>
          <div className="row" style={{ gap: 10 }}>
            <Holly size={26} />
            <span className="eyebrow">Dimexon Engagement · December 2026</span>
          </div>
          <h1 style={{ marginTop: 14, lineHeight: 0.98 }}>
            A little secret,
            <br />
            a lot of <span style={{ color: 'var(--garnet)', fontStyle: 'italic' }}>joy</span>.
          </h1>
          <p className="muted" style={{ fontSize: '1.1rem', maxWidth: 440 }}>
            {config?.eventName || 'Dimexon Secret Santa'}. Pick your name, enter the PIN your organiser
            sent you — and when the draw opens, unwrap the name you'll be gifting. 🎁
          </p>

          <div className="hero-frame foil"><HeroScene /></div>

          <div className="row wrap" style={{ marginTop: 20, gap: 10 }}>
            <span className="tag">🎄 One joyful draw</span>
            {config?.budgetCap && <span className="tag">💰 Budget {config.budgetCap}</span>}
            <span className="tag">🤫 Your Santa stays a mystery</span>
          </div>
          {progress && progress.included > 0 && (
            <p className="muted" style={{ marginTop: 16, fontSize: '0.9rem' }}>
              {progress.included} {progress.included === 1 ? 'player' : 'players'} on board
              {drawn ? ' · the draw is open 🎉' : ''}
            </p>
          )}
        </motion.div>

        {/* Login card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }} style={{ position: 'relative' }}>
          <div className="santa-peek float"><SantaCharacter size={120} /></div>
          <div className="card foil" style={{ position: 'relative', paddingTop: 34 }}>
            <h2 className="mb-0 serif" style={{ fontSize: '1.9rem' }}>
              {adminMode ? 'Organiser login' : drawn ? 'See your match' : 'Welcome in'}
            </h2>
            <div style={{ margin: '6px 0 20px' }}><GoldDivider motif="❄" /></div>

            {err && <div className="error-note">{err}</div>}

            <form onSubmit={submit}>
              {!adminMode && (
                <label className="field">
                  <span>Your name</span>
                  <select value={id} onChange={(e) => setId(e.target.value)} className="name-select">
                    <option value="">— Select your name —</option>
                    {roster.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}{r.team ? ` · ${r.team}` : ''}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <label className="field">
                <span>{adminMode ? 'Admin PIN' : 'Your PIN'}</span>
                <input
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/[^0-9A-Za-z]/g, '').toUpperCase())}
                  placeholder={adminMode ? 'Admin code' : '6-digit PIN'}
                  inputMode={adminMode ? 'text' : 'numeric'}
                  autoComplete="off"
                  maxLength={12}
                  style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', letterSpacing: '0.3em', textAlign: 'center' }}
                />
              </label>

              <button className="btn btn-gold btn-block btn-lg" disabled={busy || !canSubmit}>
                {busy ? 'One moment…' : adminMode ? '🔑 Open admin' : drawn ? '🎁 Reveal my match' : '🎄 Enter'}
              </button>
            </form>

            <p className="muted center" style={{ fontSize: '0.8rem', marginTop: 18, marginBottom: 0 }}>
              {adminMode ? (
                <>Not the organiser? <button type="button" className="linklike" onClick={() => { setAdminMode(false); setPin(''); setErr(''); }}>Back to player login</button></>
              ) : (
                <>No PIN yet? Ask the engagement team.<br />
                  Running the event? <button type="button" className="linklike" onClick={() => { setAdminMode(true); setId(''); setPin(''); setErr(''); }}>Organiser login</button></>
              )}
            </p>
          </div>
        </motion.div>
      </div>

      <style>{`
        .auth-grid { display: grid; grid-template-columns: minmax(0,1.08fr) minmax(0,0.92fr); gap: 46px; align-items: center; min-height: 64vh; }
        .hero-frame { margin-top: 26px; border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--shadow); line-height: 0; }
        .santa-peek { position: absolute; top: -104px; right: 18px; z-index: 2; filter: drop-shadow(0 14px 20px rgba(60,35,20,.3)); }
        .name-select { width: 100%; padding: 13px 14px; border: 1px solid var(--line); border-radius: 12px; background: #fff; font-family: var(--font-ui); font-size: 1.02rem; color: var(--ink); cursor: pointer; }
        .name-select:focus { outline: none; border-color: var(--gold-deep); }
        .linklike { background: none; border: none; padding: 0; color: var(--garnet); font: inherit; cursor: pointer; text-decoration: underline; }
        @media (max-width: 860px) {
          .auth-grid { grid-template-columns: 1fr; gap: 54px; }
          .santa-peek { top: -96px; right: 10px; }
        }
      `}</style>
    </Layout>
  );
}
