import { motion } from 'framer-motion';
import { useApp } from '../lib/store.jsx';
import Layout from '../components/Layout.jsx';
import { SantaCharacter, GoldDivider } from '../components/Art.jsx';

export default function Waiting() {
  const { me, config, progress, logout } = useApp();
  const notInDraw = me?.phase === 'not-in-draw';

  return (
    <Layout>
      <div style={{ maxWidth: 660, margin: '0 auto' }} className="center">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }} className="float" style={{ display: 'inline-block' }}>
          <SantaCharacter size={150} />
        </motion.div>

        {notInDraw ? (
          <>
            <h1 style={{ marginTop: 8 }}>The draw has happened</h1>
            <p className="muted" style={{ maxWidth: 480, margin: '0 auto' }}>
              It looks like you weren't part of this round. No worries — check with the engagement
              team if you think that's a mistake.
            </p>
          </>
        ) : (
          <>
            <span className="eyebrow" style={{ display: 'block', marginTop: 10 }}>You're on the list</span>
            <h1 style={{ marginTop: 10 }}>
              You're in{me?.name ? `, ${me.name.split(' ')[0]}` : ''} <span style={{ color: 'var(--pine)' }}>✓</span>
            </h1>
            <p className="muted" style={{ maxWidth: 480, margin: '0 auto' }}>
              Nothing more to do right now. The organiser will open the draw once everyone's in —
              the moment it does, your match appears right here, like magic. ✨
            </p>

            <div style={{ margin: '24px 0' }}><GoldDivider motif="❄" /></div>

            <div className="card foil">
              <div className="row spread" style={{ alignItems: 'center' }}>
                <strong className="serif" style={{ fontSize: '1.3rem' }}>Players on board</strong>
                <span className="serif" style={{ fontSize: '1.9rem', color: 'var(--pine)' }}>{progress?.included ?? 0}</span>
              </div>
              {config?.budgetCap && (
                <p className="muted" style={{ marginTop: 10, marginBottom: 0, fontSize: '0.92rem' }}>
                  🎁 Keep your gift around <strong>{config.budgetCap}</strong>. The draw hasn't opened yet — hang tight!
                </p>
              )}
            </div>

            <div className="row" style={{ justifyContent: 'center', marginTop: 24, flexWrap: 'wrap' }}>
              <button className="btn btn-ghost" onClick={logout}>Sign out</button>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
