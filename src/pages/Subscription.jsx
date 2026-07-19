import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Crown, Sparkles, ArrowRight } from 'lucide-react';
import { useAuth } from '@/lib/auth';

const FREE_FEATURES = [
  'Live TDS, PM2.5 & decibel readings',
  '30-day exposure history',
  'Filter life tracking',
  'Regional risk lookup',
  'Environmental impact stats',
];

const FAMILY_FEATURES = [
  'Parent supervises children\'s hydration goals',
  'SipSafe device alerts child to reach water goal',
  'Parents see when & how much water a child drinks',
  'Parent supervises when kid enters a bad-air zone',
  'Parent supervises how loud child listens to audio',
  'HearSafe: parents can remind kids to lower volume',
  'Parents access listening duration',
  'Parents get cartridge replacement reminders',
  'Membership links SipSafe + HearSafe + BreatheSafe for cross-product insights',
  'Detailed analytics & year-over-year comparisons (e.g. "2025–2026: 40% air improvement")',
];

export default function Subscription() {
  const { markSetupComplete, setPlan: persistPlan, setChildren } = useAuth();
  const nav = useNavigate();
  const [plan, setPlan] = useState('free');
  const [kids, setKids] = useState([{ name: '', age: '' }]);
  const [showAgePrompt, setShowAgePrompt] = useState(false);
  const [purchased, setPurchased] = useState(false);

  const finish = () => {
    persistPlan(plan);
    markSetupComplete();
    nav('/add-device');
  };

  const buyFamily = () => {
    setShowAgePrompt(true);
  };
  const confirmAges = () => {
    if (kids.some(k => !k.age)) return;
    persistPlan('family');
    setChildren(kids.map(k => ({ name: k.name.trim(), age: Number(k.age) })));
    setPurchased(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-cyan-50 py-10 px-6">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <Sparkles className="text-sky-500 mx-auto mb-2" />
          <h1 className="text-2xl font-bold text-slate-900">Choose your plan</h1>
          <p className="text-slate-500 text-sm">Pick the experience that's right for your family.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mb-6">
          {/* Free */}
          <button onClick={() => setPlan('free')}
            className={`text-left rounded-2xl p-5 border-2 transition-all ${plan === 'free' ? 'border-sky-500 bg-sky-50/50' : 'border-slate-200 bg-white'}`}>
            <div className="flex items-center justify-between mb-3">
              <span className="font-bold text-slate-900">Free</span>
              <span className="text-2xl font-bold text-slate-900">$0<span className="text-sm font-normal text-slate-400">/mo</span></span>
            </div>
            <ul className="space-y-2">
              {FREE_FEATURES.map(f => (
                <li key={f} className="flex items-start gap-2 text-sm text-slate-600">
                  <Check size={15} className="text-green-500 mt-0.5 flex-shrink-0" /> {f}
                </li>
              ))}
            </ul>
          </button>

          {/* Family */}
          <button onClick={() => setPlan('family')}
            className={`text-left rounded-2xl p-5 border-2 transition-all relative overflow-hidden ${plan === 'family' ? 'border-violet-500 bg-violet-50/50' : 'border-slate-200 bg-white'}`}>
            <div className="absolute top-3 right-3 bg-violet-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">BEST VALUE</div>
            <div className="flex items-center gap-2 mb-3">
              <Crown className="text-violet-500" size={18} />
              <span className="font-bold text-slate-900">Family</span>
            </div>
            <span className="text-2xl font-bold text-slate-900">$19<span className="text-sm font-normal text-slate-400">/mo</span></span>
            <ul className="space-y-1.5 mt-3">
              {FAMILY_FEATURES.slice(0, 5).map(f => (
                <li key={f} className="flex items-start gap-2 text-xs text-slate-600">
                  <Check size={13} className="text-violet-500 mt-0.5 flex-shrink-0" /> {f}
                </li>
              ))}
              <li className="text-xs text-slate-400 italic">+ {FAMILY_FEATURES.length - 5} more</li>
            </ul>
          </button>
        </div>

        {plan === 'family' && (
          <div className="bg-white rounded-2xl p-5 border border-slate-100 mb-6">
            <p className="text-sm font-medium text-slate-700 mb-1">Family plan includes</p>
            <ul className="space-y-2">
              {FAMILY_FEATURES.map(f => (
                <li key={f} className="flex items-start gap-2 text-sm text-slate-600">
                  <Check size={15} className="text-violet-500 mt-0.5 flex-shrink-0" /> {f}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Age entry for family */}
        {showAgePrompt && !purchased && (
          <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-6" onClick={() => setShowAgePrompt(false)}>
            <div className="bg-white rounded-2xl p-6 max-w-sm w-full" onClick={e => e.stopPropagation()}>
              <h2 className="text-lg font-bold text-slate-900 mb-1">Children's ages</h2>
              <p className="text-sm text-slate-500 mb-4">Add a name and age for each child on the family plan.</p>
              <div className="space-y-3">
                {kids.map((k, i) => (
                  <div key={i} className="space-y-2">
                    <input value={k.name} onChange={e => setKids(kids.map((x, j) => j === i ? { ...x, name: e.target.value } : x))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-900 outline-none focus:border-sky-400" placeholder={`Child ${i + 1} name`} />
                    <div className="flex gap-2">
                      <input type="number" min="1" max="17" value={k.age} onChange={e => setKids(kids.map((x, j) => j === i ? { ...x, age: e.target.value } : x))}
                        className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-slate-900 outline-none focus:border-sky-400" placeholder="Age" />
                      {kids.length > 1 && (
                        <button onClick={() => setKids(kids.filter((_, j) => j !== i))} className="text-red-400 px-2">✕</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={() => setKids([...kids, { name: '', age: '' }])} className="text-sm text-sky-600 font-medium mt-2">+ Add child</button>
              <button onClick={confirmAges} className="mt-4 w-full rounded-xl bg-violet-600 text-white font-semibold py-2.5">Confirm Purchase</button>
            </div>
          </div>
        )}

        {purchased && (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-4 mb-6 flex items-center gap-3">
            <Check className="text-green-500" />
            <p className="text-sm text-green-700 font-medium">Family plan activated! Cross-product insights are now enabled.</p>
          </div>
        )}

        <div className="flex gap-3">
          {plan === 'family' && !purchased ? (
            <button onClick={buyFamily}
              className="flex-1 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-semibold py-3 flex items-center justify-center gap-2 shadow-lg shadow-violet-500/25">
              Buy Family Plan <ArrowRight size={18} />
            </button>
          ) : (
            <button onClick={finish}
              className="flex-1 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-600 text-white font-semibold py-3 flex items-center justify-center gap-2 shadow-lg shadow-sky-500/25">
              {plan === 'family' ? 'Continue' : 'Continue with Free'} <ArrowRight size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}