import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { api } from '../lib/api.js';
import { useApp } from '../lib/store.jsx';
import Snowfall from '../components/Snowfall.jsx';
import { PremiumGift, SantaCharacter, GoldDivider } from '../components/Art.jsx';

const FESTIVE = ['#ee754d', '#e9c877', '#2f5d49', '#b23b43', '#f3ead9'];

function burst() {
  const base = { colors: FESTIVE, disableForReducedMotion: true };
  confetti({ ...base, particleCount: 130, spread: 78, origin: { y: 0.5 }, startVelocity: 50 });
  setTimeout(() => confetti({ ...base, particleCount: 60, angle: 60, spread: 55, origin: { x: 0 } }), 180);
  setTimeout(() => confetti({ ...base, particleCount: 60, angle: 120, spread: 55, origin: { x: 1 } }), 260);
  setTimeout(() => confetti({ ...base, particleCount: 90, spread: 120, scalar: 1.1, origin: { y: 0.35 } }), 520);
}

/* floating sparkles over the dark scene */
function Sparkles() {
  const pts = [[8, 22], [20, 60], [86, 18], [92, 54], [14, 82], [78, 80], [50, 12]];
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1 }}>
      {pts.map(([l, t], i) => (
        <span key={i} style={{ position: 'absolute', left: l + '%', top: t + '%', color: '#e9c877', fontSize: 10 + (i % 3) * 6, animation: `twinkle ${2.8 + (i % 4) * 0.5}s ${i * 0.3}s ease-in-out infinite` }}>✦</span>
      ))}
    </div>
  );
}

export default function Reveal() {
  const { config } = useApp();
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [stage, setStage] = useState('loading');
  const firedRef = useRef(false);

  useEffect(() => {
    api.reveal().then((d) => {
      setData(d);
      if (!d.inDraw) setStage('out');
      else if (d.alreadyRevealed) setStage('revealed');
      else setStage('closed');
    }).catch((e) => setErr(e.message));
  }, []);

  useEffect(() => {
    if (stage === 'revealed' && !firedRef.current) { firedRef.current = true; burst(); }
  }, [stage]);

  function open() {
    setStage('opening');
    api.openReveal().catch(() => {});
    setTimeout(() => setStage('revealed'), 950);
  }

  return (
    <div style={{ minHeight: '100vh', background: 'radial-gradient(1100px 680px at 50% -12%, #214a35, #0f2418 62%), #0f2418', color: 'var(--cream)', position: 'relative', overflow: 'hidden' }}>
      <Snowfall tone="dark" count={52} />
      <Sparkles />
      <div style={{ position: 'relative', zIndex: 2, maxWidth: 660, margin: '0 auto', padding: '64px 24px 96px', textAlign: 'center' }}>
        <div className="brand" style={{ justifyContent: 'center', marginBottom: 30 }}>
          <img className="logo" src="/brand/logo-white.png" alt="Dimexon" style={{ height: 24 }} />
          <span className="sep" style={{ background: 'rgba(243,234,217,.25)' }} />
          <span className="mark">
            <img className="beam" src="/brand/dimexon-beam-white.svg" alt="" aria-hidden="true" style={{ height: 16 }} />
            <span className="brandname" style={{ color: 'var(--cream)' }}>Secret Santa</span>
          </span>
        </div>

        {err && <div className="error-note">{err}</div>}

        {stage === 'out' && (
          <>
            <div className="float" style={{ display: 'inline-block' }}><SantaCharacter size={150} /></div>
            <h1 style={{ color: 'var(--cream)' }}>You weren't in this draw</h1>
            <p style={{ color: 'rgba(243,234,217,.7)' }}>Check with the engagement team if that's not right.</p>
          </>
        )}

        {(stage === 'closed' || stage === 'opening') && (
          <>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <span className="eyebrow" style={{ color: 'var(--gold-soft)' }}>The draw is open</span>
              <h1 style={{ color: 'var(--cream)', marginTop: 10 }}>Your match is wrapped up</h1>
              <p style={{ color: 'rgba(243,234,217,.72)', maxWidth: 430, margin: '0 auto 6px' }}>
                Somewhere in this box is the name you'll be gifting this year. Only you will see it.
              </p>
            </motion.div>

            <div style={{ display: 'grid', placeItems: 'center', margin: '18px 0 14px', height: 250 }}>
              <div className={stage === 'closed' ? 'float' : ''}>
                <PremiumGift size={240} open={stage === 'opening'} />
              </div>
            </div>

            {stage === 'closed' && (
              <motion.button className="btn btn-gold btn-lg" onClick={open} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                🎁 Open my gift
              </motion.button>
            )}
          </>
        )}

        {stage === 'revealed' && data?.assignee && (
          <motion.div initial={{ opacity: 0, scale: 0.92, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 20 }}>
            <motion.div className="float" style={{ display: 'inline-block' }} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.15, type: 'spring' }}>
              <SantaCharacter size={130} />
            </motion.div>
            <span className="eyebrow" style={{ color: 'var(--gold-soft)', display: 'block', marginTop: 4 }}>You are the Secret Santa for</span>
            <motion.h1
              style={{ color: 'var(--cream)', fontSize: 'clamp(2.8rem,9vw,4.6rem)', margin: '8px 0 2px', fontStyle: 'italic' }}
              initial={{ letterSpacing: '0.24em', opacity: 0 }} animate={{ letterSpacing: '0.004em', opacity: 1 }} transition={{ duration: 0.7 }}
            >
              {data.assignee.name}
            </motion.h1>
            {data.assignee.team && <p style={{ color: 'var(--gold-soft)', marginTop: 0 }}>{data.assignee.team}</p>}

            {(config?.budgetCap || data.budgetCap) && (
              <motion.span className="tag" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
                style={{ background: 'transparent', color: 'var(--gold-soft)', borderColor: 'rgba(233,200,119,.4)' }}>
                🎁 Keep the gift around {data.budgetCap || config.budgetCap}
              </motion.span>
            )}

            <div style={{ margin: '22px 0 14px' }}><GoldDivider motif="✦" /></div>

            <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
              style={{ color: 'rgba(243,234,217,.82)', fontSize: '1.08rem', maxWidth: 440, margin: '0 auto' }}>
              That's your person this year. Pick something they'll love — and
              <strong style={{ color: 'var(--cream)' }}> keep it a secret</strong> till the big reveal. 🤫
            </motion.p>
            <button className="btn btn-ghost" style={{ marginTop: 22, color: 'var(--cream)', borderColor: 'rgba(243,234,217,.3)' }} onClick={burst}>Celebrate again 🎉</button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
