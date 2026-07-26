// Renders SHAP top-factor contributions as a horizontal "signal strip" —
// echoes a seismograph / lie-detector readout, fitting for an
// explainability panel: each factor is a pulse whose length is its weight.

const LABELS = {
  hour: 'Time of day',
  repeat_offender_count: 'Repeat offender count',
  district_encoded: 'District profile',
  crime_type_encoded: 'Crime type profile',
  month: 'Seasonal / month',
  is_weekend: 'Weekend flag',
};

export default function SignalBars({ factors }) {
  const entries = Object.entries(factors || {}).sort((a, b) => b[1] - a[1]);
  const max = Math.max(...entries.map(([, v]) => v), 1);

  return (
    <div className="space-y-4">
      {entries.map(([key, value], i) => (
        <div key={key}>
          <div className="flex items-baseline justify-between mb-1.5">
            <span className="text-xs font-medium text-[var(--color-paper)]">
              {LABELS[key] || key}
            </span>
            <span className="font-mono text-xs text-[var(--color-amber)]">
              +{value.toFixed(1)}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-[var(--color-panel-2)] overflow-hidden relative">
            <div
              className="h-full rounded-full"
              style={{
                width: `${(value / max) * 100}%`,
                background: i === 0
                  ? 'linear-gradient(90deg, var(--color-amber), #f3c26a)'
                  : 'linear-gradient(90deg, var(--color-teal), #4fd6c4)',
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
