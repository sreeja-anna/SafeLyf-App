import React, { useMemo, useState, useEffect } from 'react';
import { ArrowLeft, Volume2, AlertTriangle, Clock, ShieldCheck, Info, MapPin, HeartPulse, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { generateNoiseReadings, liveDB, aggregateNoise, NOISE_RISK } from '@/lib/simData';
import { getSettings } from '@/lib/deviceSettings';
import { StatCard, RiskBadge, FilterHealth, RegionalRisk, HistoryTable, LearnMoreModal, SectionTitle, PatternCard } from '@/components/deviceUi';
import AICard from '@/components/AICard';
import DeviceSettingsModal from '@/components/DeviceSettingsModal';

export default function HearSafe({ onBack }) {
  const { getSchedule } = useAuth();
  const readings = useMemo(() => generateNoiseReadings(getSchedule()), []);
  const agg = useMemo(() => aggregateNoise(readings), [readings]);
  const [settings, setSettings] = useState(getSettings('hearsafe'));
  const [editOpen, setEditOpen] = useState(false);
  const [db, setDb] = useState(liveDB());
  const [learn, setLearn] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setDb(liveDB(db)), 4000);
    return () => clearInterval(t);
  }, [db]);

  const risk = db < 70 ? 'Safe' : db <= settings.noiseAlert ? 'Elevated' : 'Damaging';
  const todayEvents = readings.filter(r => r.date === readings[0]?.date);
  const dose = Math.min(100, Math.round(todayEvents.reduce((s, r) => {
    if (r.db <= 80) return s;
    const ratio = Math.pow(2, (r.db - 85) / 3);
    return s + ratio * 8;
  }, 0) / 480 * 100));

  const recoveryMins = dose > 50 ? Math.round((dose - 50) * 3) : 0;
  const recoveryDone = Math.min(recoveryMins, Math.round(recoveryMins * 0.43));

  const daysSinceInstall = 142;
  const linerPct = Math.round(((180 - daysSinceInstall) / 180) * 100);
  const linerDays = 180 - daysSinceInstall;

  const columns = [
    { key: 'datetime', label: 'Date & Time', render: r => <span className="whitespace-nowrap">{r.datetime}</span> },
    { key: 'db', label: 'dB', render: r => <span className="font-semibold">{r.db}</span> },
    { key: 'location', label: 'Location' },
    { key: 'risk', label: 'Band', render: r => <RiskBadge level={r.risk} /> },
  ];

  const nav = useNavigate();
  const back = () => onBack ? onBack() : nav('/devices');

  return (
    <div className="min-h-screen p-4 max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <button onClick={back} className="text-[var(--muted-text)] hover:text-[var(--text)]"><ArrowLeft size={22} /></button>
          <h1 className="text-xl font-bold">HearSafe</h1>
        </div>
        <button onClick={() => setEditOpen(true)} className="p-2 rounded-lg tint-accent-10 text-[var(--accent)]"><Settings size={18} /></button>
      </div>

      {/* Live reading */}
      <div className="bg-gradient-to-br from-[#c08028] to-[#e69d35] rounded-3xl p-6 text-white mb-4">
        <p className="text-sm opacity-90 flex items-center gap-1"><Volume2 size={14} /> Live decibel level</p>
        <div className="flex items-end gap-2 mt-1">
          <span className="text-5xl font-bold">{db}</span>
          <span className="text-lg opacity-90 mb-1.5">dB</span>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <span className="bg-white/20 px-2.5 py-0.5 rounded-full text-xs font-semibold">{risk}</span>
          <span className="text-xs opacity-80">Safe &lt;70 · Elevated 70–{settings.noiseAlert} · Damaging {settings.noiseAlert}+</span>
        </div>
      </div>

      {/* Smart alert */}
      {db > settings.noiseAlert && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-3 mb-4 flex items-center gap-2">
          <AlertTriangle className="text-red-500 flex-shrink-0" size={18} />
          <p className="text-sm text-red-700">High-decibel environment! Consider lowering your audio volume.</p>
        </div>
      )}

      {/* AI models */}
      <SectionTitle>AI models</SectionTitle>
      <div className="space-y-3">
        <AICard title="Hearing Recovery Calculator" accent="from-[#c08028] to-[#e69d35]">
          After Friday's 98 dB concert, your ears need ~{recoveryMins} min of quiet (&lt;70 dB) to fully recover. You've logged {recoveryDone} min so far — {Math.max(0, recoveryMins - recoveryDone)} min to go.
        </AICard>
        <AICard title="Smart Liner Lifespan" accent="from-[#d98c2a] to-[#e69d35]">
          Foam liner predicted to need replacing Jul 30 — your Friday concert exposure is wearing it ~18% faster than the average user.
        </AICard>
      </div>

      {/* Daily noise dose */}
      <SectionTitle>Daily noise dose</SectionTitle>
      <div className="bg-[var(--surface)] rounded-2xl p-5 border border-black/5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-3xl font-bold">{dose}<span className="text-base text-[var(--muted-text)] ml-1">%</span></p>
            <p className="text-xs text-[var(--muted-text)]">of safe daily dose (NIOSH: 85 dB avg / 8 hrs)</p>
          </div>
          <div className="relative w-16 h-16">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" strokeWidth="3" className="text-black/5" />
              <circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" strokeWidth="3"
                className={dose > 80 ? 'text-red-500' : dose > 50 ? 'text-amber-500' : 'text-[#d98c2a]'}
                strokeDasharray={`${dose} 100`} strokeLinecap="round" />
            </svg>
          </div>
        </div>
        {recoveryMins > 0 && (
          <div className="bg-amber-50 rounded-xl p-3 flex items-center gap-2">
            <HeartPulse size={16} className="text-amber-500" />
            <p className="text-sm text-amber-700"><b>{recoveryMins} min</b> of quiet time needed today to bring your dose back down.</p>
          </div>
        )}
      </div>

      <div className="mt-4">
        <FilterHealth pct={linerPct} daysLeft={linerDays} label="Acoustic foam liner (4–6 mo)" />
      </div>

      {/* Exposure history bands */}
      <SectionTitle>Exposure history (30 days)</SectionTitle>
      <div className="grid grid-cols-3 gap-3 mb-3">
        <StatCard label="Average dB" value={agg.avgDB} unit="dB" />
        <StatCard label="% time safe" value={agg.safePct} unit="%" accent="text-green-500" />
        <StatCard label="% damaging" value={agg.damagingPct} unit="%" accent="text-red-500" />
      </div>
      <div className="bg-[var(--surface)] rounded-2xl p-4 border border-black/5 mb-3">
        <div className="flex h-3 rounded-full overflow-hidden">
          <div className="bg-green-500" style={{ width: `${agg.safePct}%` }} />
          <div className="bg-amber-500" style={{ width: `${agg.elevatedPct}%` }} />
          <div className="bg-red-500" style={{ width: `${agg.damagingPct}%` }} />
        </div>
        <div className="flex justify-between text-[10px] text-[var(--muted-text)] mt-1.5">
          <span>🟢 Safe {agg.safePct}%</span>
          <span>🟡 Elevated {agg.elevatedPct}%</span>
          <span>🔴 Damaging {agg.damagingPct}%</span>
        </div>
      </div>

      {/* Environmental impact */}
      <SectionTitle>Environmental impact</SectionTitle>
      <div className="grid grid-cols-2 gap-3">
        <StatCard label="Hours of hearing protected" value={agg.hoursProtected} unit="hrs" icon={ShieldCheck} accent="text-[#c08028]" />
        <StatCard label="Loud-minutes avoided" value={agg.loudMinutesAvoided} unit="min" icon={Clock} accent="text-[#e69d35]" />
      </div>

      <div className="mt-4">
        <RegionalRisk data={NOISE_RISK} title="Regional noise-pollution risk" />
      </div>

      {/* Pattern detection */}
      <SectionTitle>Patterns</SectionTitle>
      <PatternCard icon={MapPin} title="Every Friday 8 PM: concert venue ~98 dB"
        text="Recurring loud-environment exposure detected at 'Concert Venue'. Prolonged exposure above 90 dB risks permanent hearing damage." />

      {/* History log */}
      <SectionTitle action={<button onClick={() => setLearn(true)} className="text-xs text-[var(--accent)] font-semibold flex items-center gap-1"><Info size={13} /> Learn more</button>}>
        Exposure log (30 days)
      </SectionTitle>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <StatCard label="Total readings" value={agg.count} />
        <StatCard label="% safe" value={agg.safePct} unit="%" />
      </div>
      <HistoryTable readings={readings} columns={columns} />

      <LearnMoreModal open={learn} onClose={() => setLearn(false)} title="How we calculate">
        <p><b>NIOSH daily dose</b>: 85 dB averaged over 8 hours = 100% of your safe daily dose. The dose doubles for every 3 dB increase above 85.</p>
        <p><b>Recovery minutes</b>: when your cumulative dose exceeds 50%, we estimate how many minutes of quiet (&lt;70 dB) you need to bring it back below threshold, based on the dose exchange rate.</p>
        <p><b>Smart alerts</b>: the device buzzes when you enter a high-decibel environment (&gt;{settings.noiseAlert} dB) or as you approach your daily dose limit.</p>
        <p><b>Acoustic foam liner</b>: the soft foam around the mic port is rated for ~4–6 months of use. Replace when % remaining drops below 20%.</p>
        <p><b>Bands</b>: Safe &lt;70 dB · Elevated 70–{settings.noiseAlert} dB · Damaging {settings.noiseAlert}+ dB.</p>
        <p>Every noise-exposure event is logged automatically via Bluetooth — timestamp, dB level, and location tag.</p>
      </LearnMoreModal>

      {editOpen && <DeviceSettingsModal deviceId="hearsafe" onClose={() => { setEditOpen(false); setSettings(getSettings('hearsafe')); }} />}
    </div>
  );
}