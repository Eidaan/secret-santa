import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from './api.js';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [me, setMe] = useState(null);
  const [config, setConfig] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await api.me();
      setMe(data.me);
      setConfig(data.config);
      setProgress(data.progress);
    } catch {
      // not signed in — still fetch public status for the landing page
      setMe(null);
      try {
        const s = await api.status();
        setConfig(s.config);
        setProgress(s.progress);
      } catch {
        /* server down */
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Gentle polling so the waiting screen and admin panel stay live.
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === 'visible') refresh();
    }, 12000);
    return () => clearInterval(t);
  }, [refresh]);

  const value = {
    me,
    config,
    progress,
    loading,
    refresh,
    setAuth: (m) => setMe(m),
    logout: async () => {
      await api.logout();
      setMe(null);
      await refresh();
    },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
