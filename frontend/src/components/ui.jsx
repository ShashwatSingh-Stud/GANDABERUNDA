export function StatCard({ label, value, icon: Icon, accent = 'amber' }) {
  return (
    <div className="panel rounded-lg p-4 flex items-center gap-4">
      <div
        className="w-10 h-10 rounded-md flex items-center justify-center shrink-0"
        style={{ backgroundColor: `var(--color-${accent}-dim)`, color: `var(--color-${accent})` }}
      >
        <Icon size={18} strokeWidth={1.75} />
      </div>
      <div>
        <p className="font-heading text-xl font-semibold leading-none text-[var(--color-paper)]">{value}</p>
        <p className="text-[11px] text-[var(--color-muted)] mt-1">{label}</p>
      </div>
    </div>
  );
}

export function DemoBanner({ visible }) {
  if (!visible) return null;
  return (
    <div className="mb-5 flex items-center gap-2 rounded-md border border-[var(--color-amber)]/30 bg-[var(--color-amber-dim)]/50 px-3.5 py-2 text-xs text-[var(--color-amber)]">
      <span className="live-dot w-1.5 h-1.5 rounded-full bg-[var(--color-amber)]" />
      Backend unreachable at the configured API URL — showing sample data so the UI stays fully demoable. Set{' '}
      <code className="font-mono bg-black/20 px-1 rounded">VITE_API_URL</code> and start the FastAPI server to go live.
    </div>
  );
}

export function ErrorNote({ message }) {
  if (!message) return null;
  return (
    <div className="mb-4 rounded-md border border-[var(--color-red)]/40 bg-[var(--color-red-dim)]/60 px-3.5 py-2 text-xs text-[var(--color-red)]">
      {message}
    </div>
  );
}

export function EmptyState({ title, description }) {
  return (
    <div className="text-center py-14 px-6">
      <p className="font-heading text-sm font-semibold text-[var(--color-paper)]">{title}</p>
      <p className="text-xs text-[var(--color-muted)] mt-1 max-w-xs mx-auto">{description}</p>
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-[var(--color-muted)] mb-1.5">{label}</span>
      {children}
    </label>
  );
}

export const inputCls =
  'w-full bg-[var(--color-panel-2)] border border-[var(--color-line)] rounded-md px-3 py-2 text-sm text-[var(--color-paper)] placeholder:text-[var(--color-muted)]/60 focus:border-[var(--color-amber)] transition-colors';
