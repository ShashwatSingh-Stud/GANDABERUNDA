import { useEffect, useState } from 'react';
import { Wifi, WifiOff, Loader2 } from 'lucide-react';

const TITLES = {
  dashboard: ['Command Center', 'District-wide FIR overview & filtering'],
  risk: ['Risk Predictor', 'RandomForest risk scoring with SHAP explainability'],
  dna: ['Crime DNA Matcher', 'TF-IDF cosine similarity against historical MO'],
  nlp: ['Natural Language Query', 'Plain-English search, parsed to structured filters'],
};

export default function TopBar({ page, connection }) {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const [title, subtitle] = TITLES[page] || ['', ''];

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-line)] bg-[var(--color-ink)]/80 backdrop-blur-sm sticky top-0 z-10">
      <div>
        <h1 className="font-heading font-semibold text-lg text-[var(--color-paper)]">{title}</h1>
        <p className="text-xs text-[var(--color-muted)]">{subtitle}</p>
      </div>

      <div className="flex items-center gap-5">
        <span className="hidden sm:block font-mono text-xs text-[var(--color-muted)]">
          {now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} · {now.toLocaleTimeString('en-IN', { hour12: false })} IST
        </span>

        <ConnectionBadge status={connection} />
      </div>
    </header>
  );
}

function ConnectionBadge({ status }) {
  const map = {
    online: { icon: Wifi, text: 'Backend live', cls: 'text-[var(--color-teal)] border-[var(--color-teal)]/40 bg-[var(--color-teal-dim)]' },
    offline: { icon: WifiOff, text: 'Demo data', cls: 'text-[var(--color-amber)] border-[var(--color-amber)]/40 bg-[var(--color-amber-dim)]' },
    checking: { icon: Loader2, text: 'Connecting…', cls: 'text-[var(--color-muted)] border-[var(--color-line)] bg-[var(--color-panel-2)]' },
  };
  const { icon: Icon, text, cls } = map[status] || map.checking;

  return (
    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-medium ${cls}`}>
      <Icon size={12} className={status === 'checking' ? 'animate-spin' : ''} />
      {text}
    </div>
  );
}
