import React from 'react';
import { X } from 'lucide-react';

export function StatCard({ label, value, unit, sublabel, icon: Icon, accent }) {
  return (
    <div className="bg-[var(--surface)] rounded-2xl p-4 border border-black/5">
      {Icon && <Icon size={18} className={`mb-2 ${accent || 'text-[var(--accent)]'}`} />}
      <p className="text-2xl font-bold">{value}<span className="text-sm font-normal text-[var(--muted-text)] ml-1">{unit}</span></p>
      <p className="text-xs text-[var(--muted-text)] mt-0.5">{label}</p>
      {sublabel && <p className="text-[11px] text-[var(--muted-text)] mt-0.5">{sublabel}</p>}
    </div>
  );
}

export function RiskBadge({ level }) {
  const map = {
    Safe: 'bg-green-100 text-green-700',
    Moderate: 'bg-amber-100 text-amber-700',
    Elevated: 'bg-amber-100 text-amber-700',
    Unsafe: 'bg-red-100 text-red-700',
    Damaging: 'bg-red-100 text-red-700',
  };
  return <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${map[level] || 'bg-slate-100 text-slate-600'}`}>{level}</span>;
}

export function FilterHealth({ pct, daysLeft, label = 'Filter life' }) {
  const color = pct > 40 ? 'bg-green-500' : pct > 15 ? 'bg-amber-500' : 'bg-red-500';
  return (
    <div className="bg-[var(--surface)] rounded-2xl p-4 border border-black/5">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium">{label}</span>
        <span className="text-xs text-[var(--muted-text)]">{daysLeft} days left</span>
      </div>
      <div className="flex items-end gap-2 mb-2">
        <span className="text-3xl font-bold">{pct}<span className="text-base text-[var(--muted-text)]">%</span></span>
        <span className="text-xs text-[var(--muted-text)] mb-1">remaining</span>
      </div>
      <div className="h-2.5 bg-black/5 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
      {pct < 20 && <p className="text-xs text-amber-600 font-medium mt-2">⏰ Replacement reminder: order a new cartridge soon.</p>}
    </div>
  );
}

export function RegionalRisk({ data, title }) {
  const [state, setState] = React.useState(Object.keys(data)[0]);
  const info = data[state];
  const color = info.level === 'Low' ? 'bg-green-100 text-green-700' : info.level === 'Moderate' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700';
  return (
    <div className="bg-[var(--surface)] rounded-2xl p-4 border border-black/5">
      <p className="text-sm font-medium mb-3">{title}</p>
      <select value={state} onChange={e => setState(e.target.value)}
        className="w-full rounded-xl border border-black/10 px-3 py-2 bg-transparent text-sm mb-3 outline-none focus:border-[var(--accent)]">
        {Object.keys(data).map(s => <option key={s} value={s}>{s}</option>)}
      </select>
      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${color}`}>{info.level} Risk</span>
      <p className="text-sm text-[var(--muted-text)] mt-2">{info.desc}</p>
    </div>
  );
}

export function HistoryTable({ readings, columns, emptyLabel }) {
  return (
    <div className="bg-[var(--surface)] rounded-2xl border border-black/5 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-black/[0.02]">
            <tr>
              {columns.map(c => <th key={c.key} className="text-left px-3 py-2 text-xs font-semibold text-[var(--muted-text)] uppercase">{c.label}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {readings.slice(0, 30).map((r, i) => (
              <tr key={i}>
                {columns.map(c => (
                  <td key={c.key} className="px-3 py-2 text-[var(--text)]">
                    {c.render ? c.render(r) : r[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function LearnMoreModal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-6" onClick={onClose}>
      <div className="bg-[var(--surface)] rounded-2xl max-w-md w-full max-h-[80vh] overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">{title}</h2>
          <button onClick={onClose} className="text-[var(--muted-text)]"><X size={20} /></button>
        </div>
        <div className="text-sm text-[var(--muted-text)] space-y-3">{children}</div>
      </div>
    </div>
  );
}

export function SectionTitle({ children, action }) {
  return (
    <div className="flex items-center justify-between mb-3 mt-6">
      <h2 className="text-base font-bold">{children}</h2>
      {action}
    </div>
  );
}

export function PatternCard({ icon: Icon, title, text }) {
  return (
    <div className="bg-[var(--surface)] rounded-2xl p-4 border border-black/5 flex items-start gap-3">
      <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
        <Icon size={18} className="text-amber-600" />
      </div>
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs text-[var(--muted-text)] mt-0.5">{text}</p>
      </div>
    </div>
  );
}