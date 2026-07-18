import React from 'react';
import { X, Download, FileText, ChevronRight } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { useAuth } from '@/lib/auth';
import { generateWaterReadings, aggregateWater, generateAirReadings, aggregateAir, generateNoiseReadings, aggregateNoise } from '@/lib/simData';

const CHILD_NAMES = ['Alex', 'Jordan', 'Riley', 'Sam', 'Casey'];

// Build the full analytical dataset for one person (with per-person variation)
function buildMetrics(person) {
  const water = generateWaterReadings(null);
  const air = generateAirReadings(null);
  const noise = generateNoiseReadings(null);
  const w = aggregateWater(water);
  const a = aggregateAir(air);
  const n = aggregateNoise(noise);
  const s = (Math.sin(person.key * 2.7 + 1.3) + 1) / 2; // 0..1 unique per person
  return {
    ...person,
    water, air, noise, w, a, n,
    hydrationPct: Math.round(45 + s * 50),
    avgTDS: Math.round(w.avgTDS * (0.8 + s * 0.5)),
    avgPM: (a.avgPM * (0.7 + s * 0.7)).toFixed(1),
    avgDB: Math.round(n.avgDB * (0.85 + s * 0.3)),
  };
}

function downloadPDF(m) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 48;
  let y = 0;
  const BOTTOM = H - 56;
  const ensure = (need) => { if (y + need > BOTTOM) { doc.addPage(); y = 56; } };

  // Header band
  doc.setFillColor(51, 109, 122);
  doc.rect(0, 0, W, 92, 'F');
  doc.setFillColor(230, 157, 53); doc.rect(0, 88, W, 4, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(20);
  doc.text('SafeLyf Health Report', M, 40);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(11);
  doc.text(`Confidential analytical summary — generated ${new Date().toLocaleDateString()}`, M, 62);
  doc.setFontSize(10);
  doc.text(`Subject: ${m.name}${m.age != null ? `   ·   Age ${m.age}` : ''}   ·   Role: ${m.role}`, M, 80);
  y = 124;

  const heading = (title) => {
    ensure(40);
    doc.setFillColor(51, 109, 122); doc.rect(M, y - 13, 4, 17, 'F');
    doc.setTextColor(20, 48, 58); doc.setFont('helvetica', 'bold'); doc.setFontSize(14);
    doc.text(title, M + 12, y);
    y += 24;
  };
  const metric = (label, val) => {
    ensure(20);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(90, 119, 128);
    doc.text(label, M, y);
    doc.setTextColor(20, 48, 58); doc.setFont('helvetica', 'bold');
    doc.text(String(val), M + 220, y);
    y += 16;
  };
  const para = (text) => {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(60, 80, 86);
    doc.splitTextToSize(text, W - 2 * M).forEach((l) => { ensure(16); doc.text(l, M, y); y += 14; });
    y += 6;
  };
  const miniTable = (headers, rows, widths) => {
    const total = widths.reduce((a, b) => a + b, 0);
    ensure(24);
    doc.setFillColor(224, 233, 233); doc.rect(M, y - 12, total, 20, 'F');
    doc.setTextColor(20, 48, 58); doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
    let xc = M;
    headers.forEach((h, i) => { doc.text(h, xc + 4, y + 1); xc += widths[i]; });
    y += 16;
    doc.setFont('helvetica', 'normal'); doc.setTextColor(60, 80, 86);
    rows.forEach((r, ri) => {
      ensure(16);
      if (ri % 2 === 1) { doc.setFillColor(245, 249, 249); doc.rect(M, y - 11, total, 15, 'F'); }
      let xc2 = M;
      r.forEach((cell, i) => { doc.text(String(cell), xc2 + 4, y); xc2 += widths[i]; });
      y += 15;
    });
    y += 8;
  };

  heading('Executive Summary');
  para(`Over the last 30 days, ${m.name}'s SafeLyf devices recorded ${m.w.count} hydration events, ${m.a.count} air-quality checks, and ${m.n.count} noise exposures. Hydration reached ${m.hydrationPct}% of the daily goal with an average water TDS of ${m.avgTDS} PPM. Average PM2.5 exposure was ${m.avgPM} ug/m3 and average noise exposure was ${m.avgDB} dB. ${m.hydrationPct < 60 ? 'Hydration is below target — encourage more frequent sips.' : 'Hydration is on track.'} ${Number(m.avgPM) > 35 ? 'Air exposure exceeded safe thresholds on several occasions; route planning is advised.' : 'Air exposure remained within safe limits.'} ${m.avgDB > 80 ? 'Noise exposure is elevated; hearing protection is recommended.' : 'Noise exposure is within safe limits.'}`);

  heading('SipSafe — Hydration & Water Quality');
  metric('Total water consumed (30 days)', `${(m.w.totalMl / 1000).toFixed(1)} L`);
  metric('Average TDS', `${m.avgTDS} PPM`);
  metric('Safe-water readings', `${m.w.safePct}%`);
  metric('Daily hydration progress', `${m.hydrationPct}%`);
  metric('Single-use bottles avoided', `${m.w.bottlesSaved}`);
  metric('CO2 saved', `${m.w.co2Saved} kg`);
  metric('Oil saved', `${m.w.oilSaved} L`);
  metric('Water readings logged', m.w.count);
  para('Recent water readings:');
  miniTable(['Date', 'Time', 'TDS', 'Volume', 'Risk'], m.water.slice(0, 6).map(r => [r.date, r.time, `${r.tds} PPM`, `${r.ml} ml`, r.risk]), [82, 58, 72, 70, 70]);

  heading('BreatheSafe — Air Quality & Exposure');
  metric('Average PM2.5', `${m.avgPM} ug/m3`);
  metric('Safe-air readings', `${m.a.safePct}%`);
  metric('Bad-air minutes logged', `${m.a.badAirMinutes} min`);
  metric('Breaths filtered', m.a.breathsFiltered);
  metric('Air readings logged', m.a.count);
  para('Recent air readings:');
  miniTable(['Date', 'Time', 'PM2.5', 'Location', 'Risk'], m.air.slice(0, 6).map(r => [r.date, r.time, `${r.pm25} ug/m3`, (r.location || '').slice(0, 20), r.risk]), [72, 56, 78, 150, 70]);

  heading('HearSafe — Noise & Hearing Safety');
  metric('Average noise level', `${m.avgDB} dB`);
  metric('Safe noise time', `${m.n.safePct}%`);
  metric('Elevated exposure', `${m.n.elevatedPct}%`);
  metric('Damaging exposure', `${m.n.damagingPct}%`);
  metric('Loud minutes avoided', `${m.n.loudMinutesAvoided} min`);
  metric('Hearing-protected hours', `${m.n.hoursProtected} h`);
  metric('Noise readings logged', m.n.count);
  para('Recent noise readings:');
  miniTable(['Date', 'Time', 'dB', 'Location', 'Risk'], m.noise.slice(0, 6).map(r => [r.date, r.time, `${r.db} dB`, (r.location || '').slice(0, 20), r.risk]), [72, 56, 60, 150, 70]);

  heading('AI Recommendations');
  para(`1. Hydration: ${m.hydrationPct < 70 ? 'Increase intake by ~500 ml/day and set a recurring sip reminder.' : 'Maintain current intake; continue scheduled sips.'}`);
  para(`2. Air: ${Number(m.avgPM) > 35 ? 'Use BreatheSafe route avoidance on commute days and replace the filter cartridge if below 20%.' : 'Air quality is good; no action needed.'}`);
  para(`3. Noise: ${m.avgDB > 80 ? 'Wear HearSafe earplugs in zones above 85 dB and schedule 15-minute quiet breaks.' : 'Noise exposure is safe; keep monitoring high-traffic periods.'}`);
  para('4. Devices: Keep firmware up to date and charge all keychain devices nightly.');

  ensure(30);
  y += 8;
  doc.setDrawColor(200, 210, 210); doc.line(M, y, W - M, y); y += 16;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(120, 140, 145);
  doc.text('SafeLyf — SipSafe, BreatheSafe, HearSafe. Auto-generated from device data for demonstration purposes.', M, y);

  doc.save(`SafeLyf_Report_${m.name.replace(/\s+/g, '_')}.pdf`);
}

export default function ReportSheet({ open, onClose }) {
  const { user, getChildren } = useAuth();
  if (!open) return null;
  const children = getChildren();
  const people = [
    { key: -1, name: user?.fullName?.split(' ')[0] || 'You', role: 'Parent / Guardian', age: null },
    ...children.map((child, i) => ({
      key: i,
      name: (typeof child === 'object' && child.name) ? child.name : (CHILD_NAMES[i] || `Child ${i + 1}`),
      role: 'Child (Family Plan)',
      age: typeof child === 'number' ? child : child.age,
    })),
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="bg-[var(--surface)] rounded-t-3xl sm:rounded-3xl w-full max-w-md max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-[var(--surface)] flex items-center justify-between px-5 py-4 border-b border-black/5">
          <div className="flex items-center gap-2">
            <FileText size={18} className="text-[var(--accent)]" />
            <h2 className="font-bold">Download report sheet</h2>
          </div>
          <button onClick={onClose}><X size={20} className="text-[var(--muted-text)]" /></button>
        </div>
        <div className="p-5">
          <p className="text-sm text-[var(--muted-text)] mb-4">Choose a person to generate a detailed 30-day analytical report (PDF).</p>
          <div className="space-y-2.5">
            {people.map(p => (
              <div key={p.key} className="flex items-center gap-3 bg-black/[0.02] rounded-2xl p-3">
                <div className="w-10 h-10 rounded-full bg-[var(--accent)]/15 flex items-center justify-center font-bold text-[var(--accent)]">
                  {p.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm">{p.name}</p>
                  <p className="text-xs text-[var(--muted-text)]">{p.role}{p.age != null ? ` · age ${p.age}` : ''}</p>
                </div>
                <button onClick={() => downloadPDF(buildMetrics(p))}
                  className="flex items-center gap-1.5 text-xs font-semibold bg-[var(--accent)] text-white px-3 py-2 rounded-xl">
                  <Download size={14} /> PDF
                </button>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-start gap-2 text-[11px] text-[var(--muted-text)]">
            <ChevronRight size={13} className="mt-0.5 flex-shrink-0" />
            <p>Each report covers SipSafe, BreatheSafe and HearSafe analytics, recent readings, and AI recommendations.</p>
          </div>
        </div>
      </div>
    </div>
  );
}