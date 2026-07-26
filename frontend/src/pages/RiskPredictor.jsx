import { useState } from 'react';
import { Gauge, Loader2 } from 'lucide-react';
import { api } from '../api/client';
import { demoRiskResponse, DISTRICTS, CRIME_TYPES } from '../data/demoData';
import RiskGauge from '../components/RiskGauge';
import SignalBars from '../components/SignalBars';
import { Field, inputCls, ErrorNote, EmptyState } from '../components/ui';

const DEFAULT_FORM = {
  district: 'Mysuru',
  crime_type: 'theft',
  month: 6,
  hour: 22,
  is_weekend: 1,
  repeat_offender_count: 3,
};

export default function RiskPredictor() {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [usedDemo, setUsedDemo] = useState(false);

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await api.predictRisk(form);
      setResult(data);
      setUsedDemo(false);
    } catch (err) {
      setError(`Live prediction failed (${err.message}). Showing sample response so you can preview the UI.`);
      setResult(demoRiskResponse);
      setUsedDemo(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid lg:grid-cols-5 gap-5">
      <form onSubmit={handleSubmit} className="lg:col-span-2 panel rounded-lg p-5 h-fit">
        <h3 className="font-heading text-sm font-semibold mb-4">Case parameters</h3>
        <div className="space-y-4">
          <Field label="District">
            <select className={inputCls} value={form.district} onChange={(e) => update('district', e.target.value)}>
              {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </Field>
          <Field label="Crime type">
            <select className={inputCls} value={form.crime_type} onChange={(e) => update('crime_type', e.target.value)}>
              {CRIME_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Month">
              <input type="number" min={1} max={12} className={inputCls} value={form.month}
                onChange={(e) => update('month', Number(e.target.value))} />
            </Field>
            <Field label="Hour (0–23)">
              <input type="number" min={0} max={23} className={inputCls} value={form.hour}
                onChange={(e) => update('hour', Number(e.target.value))} />
            </Field>
          </div>
          <Field label="Repeat offender count">
            <input type="number" min={0} className={inputCls} value={form.repeat_offender_count}
              onChange={(e) => update('repeat_offender_count', Number(e.target.value))} />
          </Field>
          <label className="flex items-center gap-2.5 text-sm text-[var(--color-paper)]">
            <input type="checkbox" checked={form.is_weekend === 1}
              onChange={(e) => update('is_weekend', e.target.checked ? 1 : 0)}
              className="w-4 h-4 accent-[var(--color-amber)]" />
            Incident falls on a weekend
          </label>
        </div>

        <button type="submit" disabled={loading}
          className="mt-6 w-full flex items-center justify-center gap-2 bg-[var(--color-amber)] text-[var(--color-ink)] font-semibold text-sm rounded-md py-2.5 hover:brightness-110 transition disabled:opacity-60">
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Gauge size={16} />}
          {loading ? 'Scoring…' : 'Calculate risk score'}
        </button>
      </form>

      <div className="lg:col-span-3 panel rounded-lg p-6 relative overflow-hidden">
        {usedDemo && <div className="scan-line absolute inset-0" />}
        <ErrorNote message={error} />

        {!result ? (
          <EmptyState
            title="No prediction yet"
            description="Fill in case parameters and calculate to see the risk score and SHAP explainability factors."
          />
        ) : (
          <div className="grid sm:grid-cols-5 gap-6 items-start">
            <div className="sm:col-span-2 flex justify-center">
              <RiskGauge score={result.predicted_risk_score} category={result.risk_category} />
            </div>
            <div className="sm:col-span-3">
              <h4 className="font-heading text-sm font-semibold mb-1">Top contributing factors</h4>
              <p className="text-xs text-[var(--color-muted)] mb-4">SHAP TreeExplainer feature-impact weights</p>
              <SignalBars factors={result.top_factors} />
              {result.explanation_text && (
                <p className="mt-5 text-xs leading-relaxed text-[var(--color-muted)] border-t border-[var(--color-line)] pt-4">
                  {result.explanation_text}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
