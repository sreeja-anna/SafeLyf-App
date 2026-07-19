import React, { useMemo, useState, useEffect } from 'react';
import { ArrowLeft, Droplet, Recycle, Leaf, Info, FlaskConical, TrendingDown, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { generateWaterReadings, liveTDS, aggregateWater, EPA_WATER_RISK } from '@/lib/simData';
import { getSettings } from '@/lib/deviceSettings';
import { StatCard, RiskBadge, FilterHealth, RegionalRisk, HistoryTable, LearnMoreModal, SectionTitle, PatternCard } from '@/components/deviceUi';
import AICard from '@/components/AICard';
import DeviceSettingsModal from '@/components/DeviceSettingsModal';

export default function SipSafe({ onBack }) {
  const { getSchedule } = useAuth();
  const readings = useMemo(() => generateWaterReadings(getSchedule()), []);
  const agg = useMemo(() => aggregateWater(readings), [readings]);
  const [settings, setSettings] = useState(getSettings('sipsafe'));
  const [editOpen, setEditOpen] = useState(false);
  const [tds, setTds] = useState(liveTDS());
  const [learn, setLearn] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setTds(liveTDS(tds)), 4000);
    return () => clearInterval(t);
  }, [tds]);

  const today = readings.filter(r => r.date === readings[0]?.date);
  const todayMl = today.reduce((s, r) => s + r.ml, 0);
  const goal = settings.hydrationGoal;
  const hydrationPct = Math.min(100, Math.round((todayMl / goal) * 100));
  const risk = tds <= settings.tdsAlert ? 'Safe' : tds <= 300 ? 'Moderate' : 'Unsafe';

  const daysSinceInstall = 89;
  const filterPct = Math.round(((270 - daysSinceInstall) / 270) * 100);
  const daysLeft = 270 - daysSinceInstall;

  const columns = [
    { key: 'datetime', label: 'Date & Time', render: r => <span className="whitespace-nowrap">{r.datetime}</span> },
    { key: 'tds', label: 'TDS (PPM)', render: r => <span className="font-semibold">{r.tds}</span> },
    { key: 'ml', label: 'Water (ml)', render: r => `${r.ml} ml` },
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
          <h1 className="text-xl font-bold">SipSafe</h1>
        </div>
        <button onClick={() => setEditOpen(true)} className="p-2 rounded-lg tint-accent-10 text-[var(--accent)]"><Settings size={18} /></button>
      </div>

      {/* Live reading */}
      <div className="bg-gradient-to-br from-[#2f8a64] to-[#5fbf9a] rounded-3xl p-6 text-white mb-4">
        <p className="text-sm opacity-90">Live TDS Reading</p>
        <div className="flex items-end gap-2 mt-1">
          <span className="text-5xl font-bold">{tds}</span>
          <span className="text-lg opacity-90 mb-1.5">PPM</span>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <span className="bg-white/20 px-2.5 py-0.5 rounded-full text-xs font-semibold">{risk}</span>
          <span className="text-xs opacity-80">Safe: 0–{settings.tdsAlert} · Moderate: {settings.tdsAlert + 1}–300 · Unsafe: 300+</span>
        </div>
      </div>

      {/* AI models */}
      <SectionTitle>AI models</SectionTitle>
      <div className="space-y-3">
        <AICard title="Hydration Pacing Model" accent="from-[#3a9b78] to-[#5fbf9a]">
          Combining your calendar schedule, today's 82°F heat, and your 30-day history, you'll likely hit a hydration low around 3:20 PM. Sip target auto-raised to 250 ml/hr until then — before you feel thirsty.
        </AICard>
        <AICard title="Smart Filter Lifespan" accent="from-[#5fbf9a] to-[#a8d5c2]">
          Predicted replacement: Aug 12. Your heavy-morning usage intensity puts the filter ~12 days ahead of the 270-day calendar estimate.
        </AICard>
      </div>

      <div className="mt-4">
        <FilterHealth pct={filterPct} daysLeft={daysLeft} label="Filter health (6–9 mo lifespan)" />
      </div>

      {/* Daily hydration */}
      <SectionTitle>Daily hydration</SectionTitle>
      <div className="bg-[var(--surface)] rounded-2xl p-5 border border-black/5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-3xl font-bold">{todayMl}<span className="text-base text-[var(--muted-text)] ml-1">ml</span></p>
            <p className="text-xs text-[var(--muted-text)]">of {goal} ml goal · tracked via Bluetooth</p>
          </div>
          <div className="relative w-16 h-16">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" strokeWidth="3" className="text-black/5" />
              <circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" strokeWidth="3" className="text-[#3a9b78]" strokeDasharray={`${hydrationPct} 100`} strokeLinecap="round" />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-sm font-bold">{hydrationPct}%</span>
          </div>
        </div>
        <div className="h-2 bg-black/5 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-[#5fbf9a] to-[#a8d5c2] rounded-full" style={{ width: `${hydrationPct}%` }} />
        </div>
      </div>

      {/* Environmental impact */}
      <SectionTitle>Environmental impact</SectionTitle>
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Plastic bottles saved" value={agg.bottlesSaved} icon={Recycle} accent="text-emerald-500" />
        <StatCard label="CO₂ reduced" value={agg.co2Saved} unit="kg" icon={Leaf} accent="text-green-500" />
        <StatCard label="Oil saved" value={agg.oilSaved} unit="L" icon={FlaskConical} accent="text-amber-500" />
      </div>

      <div className="mt-4">
        <RegionalRisk data={EPA_WATER_RISK} title="EPA regional water risk" />
      </div>

      {/* Pattern detection */}
      <SectionTitle>Patterns</SectionTitle>
      <PatternCard icon={TrendingDown} title="Weekday mornings trend higher TDS"
        text="Your 7–9 AM readings average ~190 PPM — likely overnight pipe stagnation. Try flushing the tap 30s before filling." />

      {/* Water history */}
      <SectionTitle action={<button onClick={() => setLearn(true)} className="text-xs text-[var(--accent)] font-semibold flex items-center gap-1"><Info size={13} /> Learn more</button>}>
        Water history (30 days)
      </SectionTitle>
      <div className="grid grid-cols-3 gap-3 mb-3">
        <StatCard label="Average TDS" value={agg.avgTDS} unit="PPM" />
        <StatCard label="% safe readings" value={agg.safePct} unit="%" />
        <StatCard label="Total readings" value={agg.count} />
      </div>
      <HistoryTable readings={readings} columns={columns} />

      <LearnMoreModal open={learn} onClose={() => setLearn(false)} title="How we calculate">
        <p><b>Bottles saved</b> = Total water (ml) ÷ 500 ml per plastic bottle</p>
        <p><b>CO₂ saved</b> = Bottles × 0.082 kg (avg manufacturing + transport carbon footprint)</p>
        <p><b>Oil saved</b> = Bottles × 0.041 L (petroleum used per PET bottle production)</p>
        <p><b>SipSafe sensor</b> automatically tracks water flow in real-time via the Bluetooth chip on the device.</p>
        <p><b>Filter replacement</b>: every 6–9 months (270 days). Removes lead + heavy metals.</p>
        <p><b>TDS bands</b>: Safe 0–{settings.tdsAlert} PPM · Moderate {settings.tdsAlert + 1}–300 PPM · Unsafe 300+ PPM.</p>
      </LearnMoreModal>

      {editOpen && <DeviceSettingsModal deviceId="sipsafe" onClose={() => { setEditOpen(false); setSettings(getSettings('sipsafe')); }} />}
    </div>
  );
}