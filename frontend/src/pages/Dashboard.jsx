import { useEffect, useMemo, useState } from 'react';
import { FileWarning, MapPin, Moon, Users } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { api } from '../api/client';
import { demoCrimes, DISTRICTS, CRIME_TYPES } from '../data/demoData';
import { StatCard, DemoBanner, ErrorNote, EmptyState, Field, inputCls } from '../components/ui';

export default function Dashboard({ isOnline }) {
  const [district, setDistrict] = useState('');
  const [crimeType, setCrimeType] = useState('');
  const [crimes, setCrimes] = useState(demoCrimes);
  const [usingDemo, setUsingDemo] = useState(!isOnline);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await api.getCrimes({ district, crime_type: crimeType, limit: 25 });
        if (cancelled) return;
        const records = Array.isArray(data) ? data : data.records || data.results || [];
        setCrimes(records.length ? records : demoCrimes);
        setUsingDemo(false);
      } catch (err) {
        if (cancelled) return;
        setUsingDemo(true);
        setCrimes(demoCrimes);
        setError(`Couldn't reach /crimes (${err.message}). Showing sample data.`);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [district, crimeType]);

  const chartData = useMemo(() => {
    const counts = {};
    crimes.forEach((c) => {
      const key = c.crime_type || 'unknown';
      counts[key] = (counts[key] || 0) + 1;
    });
    return Object.entries(counts).map(([type, count]) => ({ type, count }));
  }, [crimes]);

  const nightPct = useMemo(() => {
    if (!crimes.length) return 0;
    const night = crimes.filter((c) => c.hour >= 20 || c.hour <= 4).length;
    return Math.round((night / crimes.length) * 100);
  }, [crimes]);

  const weekendCount = crimes.filter((c) => c.is_weekend === 1).length;
  const districtCount = new Set(crimes.map((c) => c.district)).size;

  return (
    <div>
      <DemoBanner visible={usingDemo} />
      <ErrorNote message={error} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Records in view" value={crimes.length} icon={FileWarning} accent="amber" />
        <StatCard label="Districts represented" value={districtCount} icon={MapPin} accent="teal" />
        <StatCard label="Night-hour incidents" value={`${nightPct}%`} icon={Moon} accent="blue" />
        <StatCard label="Weekend incidents" value={weekendCount} icon={Users} accent="red" />
      </div>

      <div className="grid lg:grid-cols-5 gap-5">
        <div className="lg:col-span-2 panel rounded-lg p-5">
          <h3 className="font-heading text-sm font-semibold mb-4">Filter FIR records</h3>
          <div className="space-y-4">
            <Field label="District">
              <select className={inputCls} value={district} onChange={(e) => setDistrict(e.target.value)}>
                <option value="">All districts</option>
                {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </Field>
            <Field label="Crime type">
              <select className={inputCls} value={crimeType} onChange={(e) => setCrimeType(e.target.value)}>
                <option value="">All types</option>
                {CRIME_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
          </div>

          <h3 className="font-heading text-sm font-semibold mt-6 mb-4">Crime type distribution</h3>
          {chartData.length ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} layout="vertical" margin={{ left: 0, right: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-line)" horizontal={false} />
                <XAxis type="number" stroke="var(--color-muted)" fontSize={11} allowDecimals={false} />
                <YAxis type="category" dataKey="type" stroke="var(--color-muted)" fontSize={11} width={90} />
                <Tooltip
                  contentStyle={{ background: 'var(--color-panel-2)', border: '1px solid var(--color-line)', borderRadius: 6, fontSize: 12 }}
                  cursor={{ fill: 'rgba(232,163,61,0.06)' }}
                />
                <Bar dataKey="count" fill="var(--color-amber)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState title="No data to chart" description="Adjust filters to see distribution." />
          )}
        </div>

        <div className="lg:col-span-3 panel rounded-lg overflow-hidden">
          <h3 className="font-heading text-sm font-semibold px-5 pt-5 mb-1">FIR records</h3>
          <p className="text-xs text-[var(--color-muted)] px-5 mb-3">{loading ? 'Loading…' : `${crimes.length} record(s)`}</p>
          {crimes.length === 0 ? (
            <EmptyState title="No records found" description="Try widening or clearing your filters." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-wide text-[var(--color-muted)] border-y border-[var(--color-line)]">
                    <th className="px-5 py-2.5 font-medium">FIR ID</th>
                    <th className="px-3 py-2.5 font-medium">District</th>
                    <th className="px-3 py-2.5 font-medium">Type</th>
                    <th className="px-3 py-2.5 font-medium">Hour</th>
                    <th className="px-3 py-2.5 font-medium hidden sm:table-cell">Summary</th>
                  </tr>
                </thead>
                <tbody>
                  {crimes.map((c, i) => (
                    <tr key={c.fir_id || i} className="border-b border-[var(--color-line)]/60 last:border-0 hover:bg-[var(--color-panel-2)]/60">
                      <td className="px-5 py-2.5 font-mono text-xs text-[var(--color-amber)]">{c.fir_id || '—'}</td>
                      <td className="px-3 py-2.5">{c.district}</td>
                      <td className="px-3 py-2.5 capitalize">{c.crime_type}</td>
                      <td className="px-3 py-2.5 font-mono text-xs">{c.hour != null ? `${String(c.hour).padStart(2, '0')}:00` : '—'}</td>
                      <td className="px-3 py-2.5 text-[var(--color-muted)] hidden sm:table-cell max-w-xs truncate">{c.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
