import React, { useState } from 'react';
import { X, Save } from 'lucide-react';
import { getSettings, saveSettings } from '@/lib/deviceSettings';

const FIELDS = {
  sipsafe: [
    { key: 'hydrationGoal', label: 'Daily hydration goal (ml)', min: 500, max: 5000, step: 100 },
    { key: 'tdsAlert', label: 'TDS alert threshold (PPM)', min: 50, max: 500, step: 10 },
  ],
  breathesafe: [
    { key: 'airAlert', label: 'Bad-air alert threshold (µg/m³)', min: 10, max: 200, step: 5 },
  ],
  hearsafe: [
    { key: 'noiseAlert', label: 'High-noise alert threshold (dB)', min: 60, max: 120, step: 1 },
  ],
};

export default function DeviceSettingsModal({ deviceId, onClose }) {
  const [form, setForm] = useState(getSettings(deviceId));
  const fields = FIELDS[deviceId] || [];

  const save = () => { saveSettings(deviceId, form); onClose(); };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-6" onClick={onClose}>
      <div className="bg-[var(--surface)] rounded-2xl p-6 max-w-sm w-full" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Edit settings</h2>
          <button onClick={onClose}><X size={20} className="text-[var(--muted-text)]" /></button>
        </div>
        <div className="space-y-3">
          {fields.map(f => (
            <div key={f.key}>
              <label className="text-sm font-medium">{f.label}</label>
              <input type="number" min={f.min} max={f.max} step={f.step || 1} value={form[f.key]}
                onChange={e => setForm({ ...form, [f.key]: Number(e.target.value) })}
                className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2.5 bg-transparent outline-none focus:border-[var(--accent)]" />
            </div>
          ))}
        </div>
        <button onClick={save}
          className="mt-5 w-full rounded-xl bg-[var(--accent)] text-white font-semibold py-2.5 flex items-center justify-center gap-2">
          <Save size={16} /> Save
        </button>
      </div>
    </div>
  );
}