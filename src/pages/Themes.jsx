import React, { useState } from 'react';
import { Sun, Moon, Palette, Lock, Eye, Check, ArrowLeft, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme, SEASONAL_THEMES } from '@/lib/theme';

export default function Themes() {
  const { mode, setMode, customColor, setCustomColor, seasonalId, setSeasonalId, preview, isSeasonLocked } = useTheme();
  const [previewing, setPreviewing] = useState(null);
  const nav = useNavigate();

  const modes = [
    { id: 'light', label: 'Light', Icon: Sun },
    { id: 'dark', label: 'Dark', Icon: Moon },
    { id: 'color', label: 'Custom Color', Icon: Palette },
  ];

  const stopPreview = () => {
    preview(null);
    setPreviewing(null);
  };

  const SeasonalCard = ({ s }) => {
    const locked = isSeasonLocked(s);
    const active = seasonalId === s.id;
    return (
      <div className="rounded-2xl overflow-hidden border border-black/5 relative">
        <div className="h-24 relative" style={{ background: s.bg }}>
          <div className="absolute inset-0" style={{ background: s.pattern }} />
          <span className="absolute top-2 left-3 text-2xl">{s.emoji}</span>
          {locked && (
            <span className="absolute top-2 right-2 bg-black/40 text-white text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
              <Lock size={10} /> Locked
            </span>
          )}
          {active && (
            <span className="absolute bottom-2 right-2 bg-green-500 text-white text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
              <Check size={10} /> Active
            </span>
          )}
        </div>
        <div className="bg-[var(--surface)] p-3 flex items-center justify-between">
          <span className="text-sm font-semibold">{s.name}</span>
          <div className="flex gap-1.5">
            <button onClick={() => { preview(s); setPreviewing(s.id); }}
              className={`text-xs px-2.5 py-1 rounded-lg flex items-center gap-1 ${previewing === s.id ? 'bg-[var(--accent)] text-white' : 'bg-black/5 text-[var(--muted-text)]'}`}>
              <Eye size={12} /> Preview
            </button>
            <button
              disabled={locked}
              onClick={() => { setSeasonalId(active ? null : s.id); stopPreview(); }}
              className={`text-xs px-2.5 py-1 rounded-lg flex items-center gap-1 ${locked ? 'bg-black/5 text-[var(--muted-text)]/40 cursor-not-allowed' : active ? 'bg-green-500 text-white' : 'bg-[var(--accent)] text-white'}`}>
              {locked ? <Lock size={12} /> : active ? <Check size={12} /> : null}
              {locked ? 'Locked' : active ? 'On' : 'Set'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen p-5 max-w-lg mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <button onClick={() => { stopPreview(); nav('/profile'); }} className="text-[var(--muted-text)] hover:text-[var(--text)]"><ArrowLeft size={22} /></button>
        <h1 className="text-2xl font-bold">Customize Theme</h1>
      </div>

      {previewing && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-black/80 text-white text-xs px-4 py-2 rounded-full flex items-center gap-2">
          <Eye size={14} /> Previewing theme — changes won't save
          <button onClick={stopPreview} className="ml-1"><X size={14} /></button>
        </div>
      )}

      {/* Base modes */}
      <h2 className="text-sm font-semibold text-[var(--muted-text)] uppercase tracking-wide mb-3">Base theme</h2>
      <div className="grid grid-cols-3 gap-3 mb-3">
        {modes.map(m => (
          <button key={m.id} onClick={() => { setMode(m.id); setSeasonalId(null); stopPreview(); }}
            className={`rounded-2xl p-4 border-2 flex flex-col items-center gap-2 transition-all ${mode === m.id && !seasonalId ? 'border-[var(--accent)] tint-accent-5' : 'border-black/5 bg-[var(--surface)]'}`}>
            <m.Icon size={24} className="text-[var(--accent)]" />
            <span className="text-xs font-medium">{m.label}</span>
          </button>
        ))}
      </div>

      {mode === 'color' && (
        <div className="bg-[var(--surface)] rounded-2xl p-4 border border-black/5 mb-8 flex items-center gap-4">
          <input type="color" value={customColor} onChange={e => setCustomColor(e.target.value)}
            className="w-12 h-12 rounded-lg border-0 cursor-pointer" />
          <div>
            <p className="text-sm font-medium">Pick any color</p>
            <p className="text-xs text-[var(--muted-text)] uppercase">{customColor}</p>
          </div>
        </div>
      )}

      {/* Seasonal themes */}
      <h2 className="text-sm font-semibold text-[var(--muted-text)] uppercase tracking-wide mb-1">Seasonal themes</h2>
      <p className="text-xs text-[var(--muted-text)] mb-3">🔒 Locked until their season arrives. Preview anytime — set when in season.</p>
      <div className="grid grid-cols-2 gap-3">
        {SEASONAL_THEMES.map(s => <SeasonalCard key={s.id} s={s} />)}
      </div>
    </div>
  );
}