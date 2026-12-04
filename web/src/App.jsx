import { Routes, Route, Navigate } from 'react-router-dom';
import { useApp } from './lib/store.jsx';
import Layout from './components/Layout.jsx';
import Auth from './screens/Auth.jsx';
import Waiting from './screens/Waiting.jsx';
import Reveal from './screens/Reveal.jsx';
import Admin from './screens/Admin.jsx';

function Loader() {
  return (
    <Layout>
      <div className="center" style={{ padding: '80px 0', color: 'var(--ink-soft)' }}>
        <img src="/brand/dimexon-beam.svg" width="34" alt="" style={{ opacity: 0.5 }} />
        <p style={{ marginTop: 14 }}>Warming up the sleigh…</p>
      </div>
    </Layout>
  );
}

function Home() {
  const { me } = useApp();
  if (!me) return <Auth />;
  if (me.isAdmin) return <Navigate to="/admin" replace />;
  switch (me.phase) {
    case 'reveal-ready':
    case 'revealed':
      return <Reveal />;
    case 'waiting':
    case 'not-in-draw':
    default:
      return <Waiting />;
  }
}

export default function App() {
  const { loading, me } = useApp();
  if (loading) return <Loader />;

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/reveal" element={me ? <Reveal /> : <Navigate to="/" replace />} />
      <Route
        path="/admin"
        element={me?.isAdmin ? <Admin /> : <Navigate to="/" replace />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
