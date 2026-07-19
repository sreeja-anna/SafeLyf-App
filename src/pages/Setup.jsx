import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, ArrowRight, SkipForward } from 'lucide-react';
import { useAuth } from '@/lib/auth';

export default function Setup() {
  const { setSchedule } = useAuth();
  const nav = useNavigate();
  const [wakeTime, setWakeTime] = useState('07:00');
  const [sleepTime, setSleepTime] = useState('23:00');
  const [meals, setMeals] = useState({ breakfast: '08:00', lunch: '12:30', dinner: '19:00' });

  const next = (skip) => {
    if (!skip) setSchedule({ wakeTime, sleepTime, meals });
    nav('/subscription');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-cyan-50 py-10 px-6">
      <div className="max-w-md mx-auto">
        <div className="flex items-center gap-2 mb-2">
          <Clock className="text-sky-500" size={22} />
          <h1 className="text-2xl font-bold text-slate-900">Your Schedule</h1>
        </div>
        <p className="text-sky-600 text-sm font-semibold mb-6">Optional — skip if you'd like.</p>
        <p className="text-slate-500 text-sm mb-8">
          Adding your schedule helps SipSafe pace hydration, BreatheSafe predict exposure windows, and HearSafe track noise throughout your day.
        </p>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-700">Wake time</label>
              <input type="time" value={wakeTime} onChange={e => setWakeTime(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-slate-900 outline-none focus:border-sky-400" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Sleep time</label>
              <input type="time" value={sleepTime} onChange={e => setSleepTime(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-slate-900 outline-none focus:border-sky-400" />
            </div>
          </div>
          <div className="space-y-3">
            <p className="text-sm font-medium text-slate-700">Meals (optional)</p>
            {['breakfast', 'lunch', 'dinner'].map(m => (
              <div key={m} className="flex items-center justify-between">
                <span className="text-sm text-slate-600 capitalize">{m}</span>
                <input type="time" value={meals[m]} onChange={e => setMeals({ ...meals, [m]: e.target.value })}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-slate-900 outline-none focus:border-sky-400" />
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={() => next(true)}
            className="flex-1 rounded-xl border border-slate-200 bg-white text-slate-600 font-semibold py-3 flex items-center justify-center gap-2">
            <SkipForward size={18} /> Skip
          </button>
          <button onClick={() => next(false)}
            className="flex-[2] rounded-xl bg-gradient-to-r from-sky-500 to-cyan-600 text-white font-semibold py-3 flex items-center justify-center gap-2 shadow-lg shadow-sky-500/25">
            Save &amp; Continue <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}