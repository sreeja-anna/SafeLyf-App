import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import BrandLogo from '@/components/BrandLogo';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!username || !password) return;
    login(username, password);
    nav(localStorage.getItem('safelyf_setup_complete') === 'true' ? '/devices' : '/welcome');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-cyan-50 flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-8"><BrandLogo /></div>
        <h1 className="text-2xl font-bold text-center text-slate-900 mb-1">Welcome back</h1>
        <p className="text-center text-slate-500 text-sm mb-8">Log in to your SafeLyf account</p>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700">Username</label>
            <input
              value={username} onChange={e => setUsername(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              placeholder="Enter any username"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Password</label>
            <div className="relative mt-1.5">
              <input
                type={show ? 'text' : 'password'} value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-11 text-slate-900 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                placeholder="Enter any password"
              />
              <button type="button" onClick={() => setShow(!show)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <button type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-sky-500 to-cyan-600 text-white font-semibold py-3 flex items-center justify-center gap-2 shadow-lg shadow-sky-500/25 hover:shadow-sky-500/40 transition-shadow">
            <LogIn size={18} /> Log In
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-6">
          Don't have an account?{' '}
          <Link to="/signup" className="text-sky-600 font-semibold hover:underline">Sign up</Link>
        </p>
        <p className="text-center text-xs text-slate-400 mt-4">Demo mode — any username &amp; password works.</p>
      </div>
    </div>
  );
}