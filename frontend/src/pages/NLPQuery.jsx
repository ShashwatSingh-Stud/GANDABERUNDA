import { useState } from 'react';
import { Search, Loader2, Sparkles } from 'lucide-react';
import { api } from '../api/client';
import { demoNlpResponse } from '../data/demoData';
import { ErrorNote, EmptyState } from '../components/ui';

const EXAMPLES = [
  'Nighttime robberies in Mysuru last month',
  'Theft cases in Bengaluru Urban on weekends',
  'Chain snatching incidents after 8pm',
];

export default function NLPQuery() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [usedDemo, setUsedDemo] = useState(false);

  async function runQuery(q) {
    const text = q ?? query;
    if (!text.trim()) return;
    setQuery(text);
    setLoading(true);
    setError('');
    try {
      const data = await api.nlpQuery(text);
      setResult(data);
      setUsedDemo(false);
    } catch (err) {
      setError(`Live NLP parsing failed (${err.message}). Showing a sample parse so you can preview the UI.`);
      setResult(demoNlpResponse);
      setUsedDemo(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="panel rounded-lg p-5 mb-5">
        <h3 className="font-heading text-sm font-semibold mb-3 flex items-center gap-2">
          <Sparkles size={15} className="text-[var(--color-amber)]" /> Ask in plain English
        </h3>
        <form onSubmit={(e) => { e.preventDefault(); runQuery(); }} className="flex gap-2">
          <input
            className="flex-1 bg-[var(--color-panel-2)] border border-[var(--color-line)] rounded-md px-3.5 py-2.5 text-sm placeholder:text-[var(--color-muted)]/60 focus:border-[var(--color-amber)] transition-colors"
            placeholder="e.g. Nighttime robberies in Mysuru last month"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" disabled={loading || !query.trim()}
            className="flex items-center gap-2 bg-[var(--color-amber)] text-[var(--color-ink)] font-semibold text-sm rounded-md px-4 hover:brightness-110 transition disabled:opacity-60">
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
            Query
          </button>
        </form>
        <div className="flex flex-wrap gap-2 mt-3">
          {EXAMPLES.map((ex) => (
            <button key={ex} onClick={() => runQuery(ex)}
              className="text-[11px] px-2.5 py-1 rounded-full border border-[var(--color-line)] text-[var(--color-muted)] hover:text-[var(--color-amber)] hover:border-[var(--color-amber)]/40 transition-colors">
              {ex}
            </button>
          ))}
        </div>
      </div>

      <ErrorNote message={error} />

      {!result ? (
        <div className="panel rounded-lg">
          <EmptyState title="Ask a question about the data" description="Try one of the example queries above, or type your own." />
        </div>
      ) : (
        <div className="space-y-5">
          <div className="panel rounded-lg p-5">
            <h4 className="font-heading text-sm font-semibold mb-3">Parsed filters</h4>
            <div className="flex flex-wrap gap-2">
              {Object.entries(result.parsed_filters || {}).map(([k, v]) => (
                <span key={k} className="font-mono text-[11px] px-2.5 py-1 rounded-md bg-[var(--color-panel-2)] border border-[var(--color-line)] text-[var(--color-amber)]">
                  {k}: <span className="text-[var(--color-paper)]">{String(v)}</span>
                </span>
              ))}
            </div>
            {typeof result.results_count === 'number' && (
              <p className="text-xs text-[var(--color-muted)] mt-3">{result.results_count} matching record(s) in the database</p>
            )}
          </div>

          {Array.isArray(result.records) && result.records.length > 0 && (
            <div className="panel rounded-lg overflow-hidden">
              <h4 className="font-heading text-sm font-semibold px-5 pt-5 mb-3">Matching records</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-[11px] uppercase tracking-wide text-[var(--color-muted)] border-y border-[var(--color-line)]">
                      <th className="px-5 py-2.5 font-medium">FIR ID</th>
                      <th className="px-3 py-2.5 font-medium">District</th>
                      <th className="px-3 py-2.5 font-medium">Type</th>
                      <th className="px-3 py-2.5 font-medium hidden sm:table-cell">Summary</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.records.map((r, i) => (
                      <tr key={r.fir_id || i} className="border-b border-[var(--color-line)]/60 last:border-0">
                        <td className="px-5 py-2.5 font-mono text-xs text-[var(--color-amber)]">{r.fir_id || '—'}</td>
                        <td className="px-3 py-2.5">{r.district}</td>
                        <td className="px-3 py-2.5 capitalize">{r.crime_type}</td>
                        <td className="px-3 py-2.5 text-[var(--color-muted)] hidden sm:table-cell max-w-xs truncate">{r.summary}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {usedDemo && <p className="text-[11px] text-[var(--color-muted)] text-center">Sample data shown — connect the backend for live parsing.</p>}
        </div>
      )}
    </div>
  );
}
