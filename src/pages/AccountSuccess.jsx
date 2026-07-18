import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import BrandLogo from '@/components/BrandLogo';

export default function AccountSuccess() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [show, setShow] = useState(false);
  useEffect(() => { const t = setTimeout(() => setShow(true), 100); return () => clearTimeout(t); }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-cyan-50 flex items-center justify-center p-6">
      <div className={`text-center max-w-sm transition-all duration-500 ${show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <div className="flex justify-center mb-6"><BrandLogo /></div>
        <div className="flex justify-center mb-5">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle2 className="text-green-500" size={48} />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Account successfully created</h1>
        <p className="text-slate-500 mb-8">
          Welcome to SafeLyf{user?.fullName ? `, ${user.fullName}` : ''}! Your account is ready. Let's get you set up.
        </p>
        <button onClick={() => nav('/welcome')}
          className="w-full rounded-xl bg-gradient-to-r from-sky-500 to-cyan-600 text-white font-semibold py-3 flex items-center justify-center gap-2 shadow-lg shadow-sky-500/25">
          Continue <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}