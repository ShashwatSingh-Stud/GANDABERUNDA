import { LayoutGrid, Gauge, Dna, MessageSquareText, ShieldHalf } from 'lucide-react';

const NAV = [
  { id: 'dashboard', label: 'Command Center', icon: LayoutGrid },
  { id: 'risk', label: 'Risk Predictor', icon: Gauge },
  { id: 'dna', label: 'Crime DNA Matcher', icon: Dna },
  { id: 'nlp', label: 'NL Query', icon: MessageSquareText },
];

export default function Sidebar({ active, onNavigate }) {
  return (
    <aside className="hidden md:flex md:flex-col w-60 shrink-0 border-r border-[var(--color-line)] bg-[var(--color-panel)]/60 backdrop-blur-sm">
      <div className="flex items-center gap-2.5 px-5 py-6 border-b border-[var(--color-line)]">
        <ShieldHalf className="text-[var(--color-amber)]" size={26} strokeWidth={1.75} />
        <div>
          <p className="font-heading font-semibold text-sm leading-tight text-[var(--color-paper)]">KSP Intelligence</p>
          <p className="text-[10px] tracking-widest text-[var(--color-muted)] uppercase">Crime Analytics Console</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1">
        {NAV.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors
                ${isActive
                  ? 'bg-[var(--color-amber-dim)] text-[var(--color-amber)]'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-paper)] hover:bg-[var(--color-panel-2)]'}`}
            >
              <Icon size={17} strokeWidth={1.75} />
              {label}
            </button>
          );
        })}
      </nav>

      <div className="px-5 py-4 border-t border-[var(--color-line)] text-[10px] text-[var(--color-muted)] leading-relaxed">
        <p className="uppercase tracking-widest text-[var(--color-muted)]/70 mb-1">Datathon 2026</p>
        Karnataka State Police × Hack2skill × Zoho — Challenge 2
      </div>
    </aside>
  );
}
