import React, { useMemo, useState, useEffect } from 'react';
import { ArrowLeft, Wind, AlertTriangle, Flame, Footprints, ShieldCheck, Leaf, Info, MapPin, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { generateAirReadings, livePM25, aggregateAir, AIR_RISK } from '@/lib/simData';
import { getSettings } from '@/lib/deviceSettings';
import { StatCard, RiskBadge, FilterHealth, RegionalRisk, HistoryTable, LearnMoreModal, SectionTitle, PatternCard } from '@/components/deviceUi';
import AICard from '@/components/AICard';
import DeviceSettingsModal from '@/components/DeviceSettingsModal';

export default function BreatheSafe({ onBack }) {
  const { getSchedule } = useAuth();
  const readings = useMemo(() => generateAirReadings(getSchedule()), []);
  const agg = useMemo(() => aggregateAir(readings), [readings]);
  const [settings, setSettings] = useState(getSettings('breathesafe'));
  const [editOpen, setEditOpen] = useState(false);
  const [pm25, setPm25] = useState(livePM25());
  const [learn, setLearn] = useState(false);
  const [wildfire, setWildfire] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setPm25(livePM25(pm25)), 4000);
    return () => clearInterval(t);
  }, [pm25]);

  const risk = pm25 <= settings.airAlert ? 'Safe' : pm25 <= 90 ? 'Moderate' : 'Unsafe';
  const capOpens = readings.length;
  const filterPct = Math.max(0, Math.round((1 - capOpens / 275) * 100));
  const daysLeft = Math.max(0, Math.round((275 - capOpens) / 3));

  const columns = [
    { key: 'datetime', label: 'Date & Time', render: r => <span className="whitespace-nowrap">{r.datetime}</span> },
    { key: 'pm25', label: 'PM2.5 (µg/m³)', render: r => <span className="font-semibold">{r.pm25}</span> },
    { key: 'location', label: 'Location' },
    { key: 'risk', label: 'Risk', render: r => <RiskBadge level={r.risk} /> },
  ];

  const nav = useNavigate();
  const back = () => onBack ? onBack() : nav('/devices');

  return (
    <div className="min-h-screen p-4 max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <button onClick={back} className="text-[var(--muted-text)] hover:text-[var(--text)]"><ArrowLeft size={22} /></button>
          <h1 className="text-xl font-bold">BreatheSafe</h1>
        </div>
        <button onClick={() => setEditOpen(true)} className="p-2 rounded-lg tint-accent-10 text-[var(--accent)]"><Settings size={18} /></button>
      </div>

      {/* Wildfire banner */}
      {wildfire && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <Flame className="text-red-500" size={20} />
            <span className="font-bold text-red-700">Wildfire Mode Active</span>
          </div>
          <p className="text-sm text-red-600 mb-3">Regional wildfire smoke alert in effect. PM2.5 expected to exceed 150 µg/m³.</p>
          <div className="bg-white/60 rounded-xl p-3 space-y-1.5 text-sm text-red-700">
            <p className="font-semibold mb-1">Prep checklist:</p>
            <p>✓ Check mask / BreatheSafe filter</p>
            <p>✓ Stay indoors, seal windows</p>
            <p>✓ Run air purifier on high</p>
          </div>
          <div className="bg-white/60 rounded-xl p-3 mt-2 text-sm text-red-700 flex items-start gap-2">
            <Footprints size={16} className="mt-0.5" />
            <span><b>Safe route:</b> Consider an indoor route via Elm St to avoid the smoke plume.</span>
          </div>
        </div>
      )}

      {/* Live reading */}
      <div className="bg-gradient-to-br from-[#2b6c78] to-[#336d7a] rounded-3xl p-6 text-white mb-4">
        <p className="text-sm opacity-90 flex items-center gap-1"><Wind size={14} /> Live PM2.5</p>
        <div className="flex items-end gap-2 mt-1">
          <span className="text-5xl font-bold">{pm25}</span>
          <span className="text-lg opacity-90 mb-1.5">µg/m³</span>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <span className="bg-white/20 px-2.5 py-0.5 rounded-full text-xs font-semibold">{risk}</span>
          <span className="text-xs opacity-80">Bad-air alert threshold: &gt;{settings.airAlert} µg/m³</span>
        </div>
      </div>

      {/* Smart alert */}
      {pm25 > settings.airAlert && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 mb-4 flex items-center gap-2">
          <AlertTriangle className="text-amber-500 flex-shrink-0" size={18} />
          <p className="text-sm text-amber-700">You're in a bad-air zone. BreatheSafe is filtering your breaths.</p>
        </div>
      )}

      {/* AI models */}
      <SectionTitle>AI models</SectionTitle>
      <div className="space-y-3">
        <AICard title="Proactive Bad-Air Alerts" accent="from-[#2b6c78] to-[#336d7a]">
          Learning your daily routes via GPS, your usual 7:45 AM path passes the Main St zone (PM2.5 ~140). BreatheSafe will buzz 2 blocks before you reach it — take the Park Ave detour.
        </AICard>
        <AICard title="Smart Smoke Route Finder" accent="from-[#2b6c78] to-[#336d7a]">
          Wind is pushing wildfire smoke SE at 12 mph. Mapped a cleaner indoor route via the Elm St arcade — 73% less exposure than your usual path.
        </AICard>
        <AICard title="Smart Filter Lifespan" accent="from-[#3a8a98] to-[#5fbcc8]">
          At your current cap-open rate (4.2/day), your filter hits end-of-life in ~38 days — ahead of the 3-month calendar mark.
        </AICard>
      </div>

      <div className="mt-4">
        <FilterHealth pct={filterPct} daysLeft={daysLeft} label="Filter life (250–300 cap-opens)" />
      </div>

      {/* Exposure history */}
      <SectionTitle>Exposure history</SectionTitle>
      <div className="grid grid-cols-2 gap-3">
        <StatCard label="Fresh-air minutes today" value={readings.filter(r => r.risk === 'Safe').length * 4} unit="min" icon={Leaf} accent="text-[#336d7a]" />
        <StatCard label="Bad-air minutes today" value={agg.badAirMinutes} unit="min" icon={AlertTriangle} accent="text-red-500" />
      </div>
      <div className="mt-3 bg-[var(--surface)] rounded-2xl p-4 border border-black/5">
        <p className="text-xs text-[var(--muted-text)] mb-2">7-day average PM2.5 trend</p>
        <div className="flex items-end gap-1 h-20">
          {[22, 28, 18, 45, 31, 52, pm25].map((v, i) => (
            <div key={i} className="flex-1 flex flex-col items-center justify-end gap-1">
              <div className={`w-full rounded-t ${v > settings.airAlert ? 'bg-amber-500' : 'bg-[#336d7a]'}`} style={{ height: `${Math.min(100, v)}%` }} />
              <span className="text-[10px] text-[var(--muted-text)]">{['M', 'T', 'W', 'T', 'F', 'S', 'Today'][i]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Environmental impact */}
      <SectionTitle>Environmental impact</SectionTitle>
      <div className="grid grid-cols-2 gap-3">
        <StatCard label="N95-equivalent breaths filtered" value={agg.breathsFiltered} icon={ShieldCheck} accent="text-[#336d7a]" />
        <StatCard label="Polluted-air minutes avoided" value={agg.badAirMinutes} unit="min" icon={Wind} accent="text-[#3a8a98]" />
      </div>

      <div className="mt-4">
        <RegionalRisk data={AIR_RISK} title="Regional air-quality risk" />
      </div>
      <button onClick={() => setWildfire(!wildfire)}
        className="mt-3 w-full rounded-xl border border-red-200 bg-red-50/50 text-red-600 font-semibold py-2.5 text-sm flex items-center justify-center gap-2">
        <Flame size={16} /> {wildfire ? 'Dismiss wildfire alert' : 'Simulate wildfire alert'}
      </button>

      {/* Pattern detection */}
      <SectionTitle>Patterns</SectionTitle>
      <PatternCard icon={MapPin} title="Tuesday bus stop: AQI 140"
        text="Recurring bad-air exposure detected at 'Bus Stop – Main St' on weekday mornings (7:45–8:15 AM). Consider an alternate route." />

      {/* History log */}
      <SectionTitle action={<button onClick={() => setLearn(true)} className="text-xs text-[var(--accent)] font-semibold flex items-center gap-1"><Info size={13} /> Learn more</button>}>
        Exposure log (30 days)
      </SectionTitle>
      <div className="grid grid-cols-3 gap-3 mb-3">
        <StatCard label="Average PM2.5" value={agg.avgPM} unit="µg/m³" />
        <StatCard label="% safe range" value={agg.safePct} unit="%" />
        <StatCard label="Total readings" value={agg.count} />
      </div>
      <HistoryTable readings={readings} columns={columns} />

      <LearnMoreModal open={learn} onClose={() => setLearn(false)} title="How we calculate">
        <p><b>Bad-air threshold</b>: PM2.5 &gt; {settings.airAlert} µg/m³, matching the EPA "Unhealthy for Sensitive Groups" breakpoint. Your device buzzes when you enter a zone above this.</p>
        <p><b>Filter life</b>: rated for ~250–300 cap-opens or ~3–4 months of typical use, whichever comes first. Each cap-open is logged via Bluetooth with a timestamp, location tag, and the PM2.5 at that moment.</p>
        <p><b>Fresh-air vs bad-air minutes</b>: estimated from cap-open events × average minutes per filtered breath session.</p>
        <p><b>N95-equivalent breaths</b>: ~4 filtered breaths per cap-open, summed over all logged events.</p>
        <p><b>Pattern detection</b>: clusters location + time data to flag recurring bad-air spots automatically.</p>
      </LearnMoreModal>

      {editOpen && <DeviceSettingsModal deviceId="breathesafe" onClose={() => { setEditOpen(false); setSettings(getSettings('breathesafe')); }} />}
    </div>
  );
}