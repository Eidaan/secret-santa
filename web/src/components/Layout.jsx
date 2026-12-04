import { useApp } from '../lib/store.jsx';
import { useNavigate } from 'react-router-dom';
import Snowfall from './Snowfall.jsx';

export default function Layout({ children, snow = true }) {
  const { me, logout } = useApp();
  const nav = useNavigate();

  return (
    <>
      {snow && <Snowfall />}
      <div className="shell">
        <header className="topbar">
          <div className="brand">
            <img className="logo" src="/brand/logo-black.png" alt="Dimexon" />
            <span className="sep" />
            <span className="mark">
              <img className="beam" src="/brand/dimexon-beam.svg" alt="" aria-hidden="true" />
              <span className="brandname">
                Secret <b>Santa</b>
              </span>
            </span>
          </div>
          {me && (
            <div className="who">
              <span className="pill">{me.name.split(' ')[0]}</span>
              {me.isAdmin && (
                <button className="btn btn-ghost" style={{ padding: '6px 14px' }} onClick={() => nav('/admin')}>
                  Admin
                </button>
              )}
              <button className="btn btn-ghost" style={{ padding: '6px 14px' }} onClick={logout}>
                Sign out
              </button>
            </div>
          )}
        </header>

        <main className="main">
          <div className="wrap" style={{ width: '100%' }}>{children}</div>
        </main>

        <footer className="footer">
          A Dimexon engagement moment · Future Perfect
          <img src="/brand/logo-black.png" alt="Dimexon" />
        </footer>
      </div>
    </>
  );
}
