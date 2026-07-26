import { useState } from 'react';
import { Dna, Loader2 } from 'lucide-react';
import { api } from '../api/client';
import { demoSimilarCases } from '../data/demoData';
import { Field, inputCls, ErrorNote, EmptyState } from '../components/ui';

const PLACEHOLDER =
  'Two unknown males on a black motorcycle intercepted victim near jewellery market at night, threatened with knife, snatched gold chain and fled.';

export default function CrimeDNA() {
  const [description, setDescription] = useState('');
  const [topN, setTopN] = useState(3);
  const [matches, setMatches] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [usedDemo, setUsedDemo] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!description.trim()) return;
    setLoading(true);
    setError('');
    try {
      const data = await api.findSimilarCases({ case_description: description, top_n: topN });
      setMatches(data.matched_cases || []);
      setUsedDemo(false);
    } catch (err) {
      setError(`Live matching failed (${err.message}). Showing sample matches so you can preview the UI.`);
      setMatches(demoSimilarCases.matched_cases);
      setUsedDemo(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid lg:grid-cols-5 gap-5">
      <form onSubmit={handleSubmit} className="lg:col-span-2 panel rounded-lg p-5 h-fit">
        <h3 className="font-heading text-sm font-semibold mb-4">Case narrative</h3>
        <Field label="FIR description / modus operandi">
          <textarea
            rows={7}
            className={inputCls}
            placeholder={PLACEHOLDER}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Field>
        <div className="mt-4">
          <Field label="Number of matches to return">
            <input type="number" min={1} max={10} className={inputCls} value={topN}
              onChange={(e) => setTopN(Number(e.target.value))} />
          </Field>
        </div>
        <button type="submit" disabled={loading || !description.trim()}
          className="mt-6 w-full flex items-center justify-center gap-2 bg-[var(--color-teal)] text-[var(--color-ink)] font-semibold text-sm rounded-md py-2.5 hover:brightness-110 transition disabled:opacity-60">
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Dna size={16} />}
          {loading ? 'Matching…' : 'Find similar cases'}
        </button>
      </form>

      <div className="lg:col-span-3 space-y-4">
        <ErrorNote message={error} />
        {!matches ? (
          <div className="panel rounded-lg">
            <EmptyState
              title="No matches yet"
              description="Paste a case narrative to search historical FIRs for matching modus operandi."
            />
          </div>
        ) : matches.length === 0 ? (
          <div className="panel rounded-lg">
            <EmptyState title="No similar cases found" description="This modus operandi doesn't match existing records closely." />
          </div>
        ) : (
          matches.map((m, i) => <MatchCard key={m.fir_id || i} match={m} rank={i + 1} />)
        )}
        {usedDemo && matches?.length > 0 && (
          <p className="text-[11px] text-[var(--color-muted)] text-center">Sample data shown — connect the backend for live matches.</p>
        )}
      </div>
    </div>
  );
}

function MatchCard({ match, rank }) {
  const pct = Math.round((match.similarity_score || 0) * 100);
  return (
    <div className="panel rounded-lg p-5 relative overflow-hidden">
      <div
        className="absolute -top-2 -left-2 w-14 h-14 flex items-end justify-start pl-2 pb-1 stamp-corner text-[10px] font-mono font-semibold text-[var(--color-ink)]"
        style={{ background: 'var(--color-teal)' }}
      >
        #{rank}
      </div>
      <div className="flex items-start justify-between gap-4 pl-8">
        <div>
          <p className="font-mono text-xs text-[var(--color-amber)]">{match.fir_id}</p>
          <p className="text-sm font-medium mt-1">{match.district} · <span className="capitalize text-[var(--color-muted)]">{match.crime_type}</span></p>
        </div>
        <div className="text-right shrink-0">
          <p className="font-heading text-2xl font-bold text-[var(--color-teal)]">{pct}%</p>
          <p className="text-[10px] uppercase tracking-widest text-[var(--color-muted)]">Match</p>
        </div>
      </div>
      <p className="text-xs text-[var(--color-muted)] leading-relaxed mt-3 pl-8">{match.summary}</p>
      <div className="h-1.5 rounded-full bg-[var(--color-panel-2)] mt-4 overflow-hidden">
        <div className="h-full rounded-full bg-[var(--color-teal)]" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
