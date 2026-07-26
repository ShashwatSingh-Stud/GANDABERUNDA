const CIRC = 2 * Math.PI * 54;

function riskColor(score) {
  if (score >= 70) return 'var(--color-red)';
  if (score >= 40) return 'var(--color-amber)';
  return 'var(--color-teal)';
}

export default function RiskGauge({ score = 0, category = '' }) {
  const pct = Math.max(0, Math.min(100, score));
  const offset = CIRC - (pct / 100) * CIRC;
  const color = riskColor(pct);

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-40 h-40">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
          <circle cx="60" cy="60" r="54" fill="none" stroke="var(--color-panel-2)" strokeWidth="10" />
          <circle
            cx="60" cy="60" r="54" fill="none"
            stroke={color} strokeWidth="10" strokeLinecap="round"
            strokeDasharray={CIRC} strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.8s ease, stroke 0.4s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-heading text-3xl font-bold text-[var(--color-paper)]">{pct.toFixed(1)}</span>
          <span className="text-[10px] uppercase tracking-widest text-[var(--color-muted)]">/ 100</span>
        </div>
      </div>
      {category && (
        <span
          className="mt-3 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide"
          style={{ color, backgroundColor: `${color}1A`, border: `1px solid ${color}55` }}
        >
          {category}
        </span>
      )}
    </div>
  );
}
