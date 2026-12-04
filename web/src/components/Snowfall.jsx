import { useMemo } from 'react';

// Lightweight CSS snowfall — a handful of drifting dots, not a particle engine.
export default function Snowfall({ count = 36, tone = 'light' }) {
  const flakes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const size = 2 + Math.random() * 5;
        return {
          key: i,
          left: Math.random() * 100,
          size,
          drift: (Math.random() * 60 - 30).toFixed(0) + 'px',
          duration: 7 + Math.random() * 11,
          delay: -Math.random() * 18,
          opacity: 0.35 + Math.random() * 0.5,
        };
      }),
    [count]
  );
  return (
    <div className="snow-layer" aria-hidden="true">
      {flakes.map((f) => (
        <span
          key={f.key}
          className="snow-dot"
          style={{
            left: f.left + '%',
            width: f.size,
            height: f.size,
            '--drift': f.drift,
            animationDuration: f.duration + 's',
            animationDelay: f.delay + 's',
            opacity: f.opacity,
            background: tone === 'dark' ? '#f3ead9' : '#ffffff',
          }}
        />
      ))}
    </div>
  );
}
