import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Droplet, Wind, Ear } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import BrandLogo from '@/components/BrandLogo';

export default function Welcome() {
  const { user } = useAuth();
  const nav = useNavigate();
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f3f8f4] via-[#e9f2f1] to-[#e4edee] flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        <div className="flex justify-center mb-6"><BrandLogo size="lg" /></div>
        <h1 className="text-4xl font-bold text-slate-900 mb-2">
          Welcome{user?.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}!
        </h1>
        <p className="text-slate-500 mb-10 text-lg">Let's set up your SafeLyf experience.</p>

        <div className="grid grid-cols-3 gap-3 mb-10">
          {[
            { Icon: Droplet, name: 'SipSafe', color: 'text-[#3a9b78]', bg: 'bg-[#eaf5ef]' },
            { Icon: Wind, name: 'BreatheSafe', color: 'text-[#336d7a]', bg: 'bg-[#e3edef]' },
            { Icon: Ear, name: 'HearSafe', color: 'text-[#c08028]', bg: 'bg-[#fbeede]' },
          ].map(p => (
            <div key={p.name} className={`${p.bg} rounded-2xl py-5 flex flex-col items-center gap-2`}>
              <p.Icon size={28} className={p.color} />
              <span className="text-xs font-semibold text-slate-700">{p.name}</span>
            </div>
          ))}
        </div>

        <button onClick={() => nav('/setup')}
          className="w-full rounded-xl bg-gradient-to-r from-[#2b6c78] to-[#336d7a] text-white font-semibold py-3.5 flex items-center justify-center gap-2 shadow-lg shadow-[#336d7a]/25">
          Get Started <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}