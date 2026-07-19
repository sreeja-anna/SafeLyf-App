import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Droplet, Wind, Volume2, Crown, ArrowLeft, AlertTriangle, FileText } from 'lucide-react';
import ReportSheet from '@/components/family/ReportSheet';
import { useAuth } from '@/lib/auth';
import AICard from '@/components/AICard';

const NAMES = ['Alex', 'Jordan', 'Riley', 'Sam', 'Casey'];

export default function Family() {
  const { getPlan, getChildren } = useAuth();
  const plan = getPlan();
  const children = getChildren();
  const [tick, setTick] = useState(0);
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setTick(x => x + 1), 4000);
    return () => clearInterval(t);
  }, []);

  if (plan !== 'family' || children.length === 0) {
    return (
      <div className="min-h-screen p-5 max-w-lg mx-auto flex flex-col items-center justify-center text-center">
        <Crown className="text-[#336d7a] mb-3" size={40} />
        <h1 className="text-xl font-bold mb-1">Family plan required</h1>
        <p className="text-sm text-[var(--muted-text)] mb-5 max-w-xs">
          The live parent-child supervision dashboard is part of the Family plan. Add children during setup to unlock it.
        </p>
        <Link to="/profile" className="text-[var(--accent)] font-semibold text-sm flex items-center gap-1">
          <ArrowLeft size={16} /> Back to profile
        </Link>
      </div>
    );
  }

  // Lightweight per-child live metrics, re-rolled each tick
  const childData = children.map((child, i) => {
    const age = typeof child === 'number' ? child : child.age;
    const name = (typeof child === 'object' && child.name) ? child.name : (NAMES[i] || `Child ${i + 1}`);
    const r1 = (Math.sin(i * 7 + tick * 0.9) + 1) / 2;
    const r2 = (Math.sin(i * 3 + tick * 0.7) + 1) / 2;
    const r3 = (Math.sin(i * 5 + tick * 0.5) + 1) / 2;
    const hydrationPct = Math.round(35 + r1 * 60);
    const pm25 = Math.round(12 + r2 * 130);
    const db = Math.round(55 + r3 * 55);
    const airRisk = pm25 <= 35 ? 'Safe' : pm25 <= 90 ? 'Moderate' : 'Unsafe';
    const noiseRisk = db < 70 ? 'Safe' : db <= 90 ? 'Elevated' : 'Damaging';
    return { age, name, hydrationPct, pm25, db, airRisk, noiseRisk };
  });

  const stressChild = childData[Math.floor(tick / 2) % childData.length];

  return (
    <div className="min-h-screen p-5 max-w-lg mx-auto">
      <div className="flex items-center gap-2 mb-4">
        <Link to="/profile" className="text-[var(--muted-text)] hover:text-[var(--text)]"><ArrowLeft size={22} /></Link>
        <h1 className="text-xl font-bold">Family Supervision</h1>
        <span className="ml-auto text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-semibold">● Live</span>
        <button onClick={() => setReportOpen(true)}
          className="flex items-center gap-1.5 text-xs font-semibold bg-[var(--accent)] text-white px-3 py-1.5 rounded-full">
          <FileText size={13} /> Report
        </button>
      </div>

      <div className="mb-4">
        <AICard title="Cross-Product Health Insights" accent="from-[#2b6c78] to-[#3a8a98]">
          Today {stressChild.name}'s combined physiological stress is elevated: {100 - stressChild.hydrationPct}% behind on water,
          {' '}{stressChild.airRisk === 'Safe' ? 'breathing clean air' : `entered a ${stressChild.airRisk.toLowerCase()} air zone (PM2.5 ${stressChild.pm25})`},
          {' '}and {stressChild.noiseRisk === 'Damaging' ? 'loud noise exposure' : 'moderate noise'}. Suggest indoor rest + 2 extra sips.
        </AICard>
      </div>

      <div className="space-y-4">
        {childData.map((c, i) => (
          <div key={i} className="bg-[var(--surface)] rounded-2xl p-4 border border-black/5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-bold">{c.name}</h3>
                <p className="text-xs text-[var(--muted-text)]">Age {c.age}</p>
              </div>
              <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-semibold">● Live</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-[#eaf5ef] rounded-xl p-2.5">
                <Droplet className="text-[#2f8a64] mx-auto mb-1" size={16} />
                <p className="text-sm font-bold">{c.hydrationPct}%</p>
                <p className="text-[10px] text-[var(--muted-text)]">Water goal</p>
              </div>
              <div className="bg-[#e3edef] rounded-xl p-2.5">
                <Wind className="text-[#336d7a] mx-auto mb-1" size={16} />
                <p className="text-sm font-bold">{c.pm25}</p>
                <p className="text-[10px] text-[var(--muted-text)]">PM2.5</p>
              </div>
              <div className="bg-[#fbeede] rounded-xl p-2.5">
                <Volume2 className="text-[#b5771f] mx-auto mb-1" size={16} />
                <p className="text-sm font-bold">{c.db}</p>
                <p className="text-[10px] text-[var(--muted-text)]">dB</p>
              </div>
            </div>
            {c.airRisk !== 'Safe' && (
              <div className="mt-2 bg-amber-50 rounded-lg p-2 flex items-center gap-1.5">
                <AlertTriangle size={14} className="text-amber-500 flex-shrink-0" />
                <span className="text-xs text-amber-700">{c.name} is in a {c.airRisk.toLowerCase()} air zone — reminded to take a detour.</span>
              </div>
            )}
          </div>
        ))}
      </div>

      <ReportSheet open={reportOpen} onClose={() => setReportOpen(false)} />
    </div>
  );
}