import React, { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, UserPlus, Check, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import BrandLogo from '@/components/BrandLogo';

export default function Signup() {
  const { signup } = useAuth();
  const nav = useNavigate();
  const [name, setName] = useState('');
  const [contactMethod, setContactMethod] = useState('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [agree, setAgree] = useState(false);
  const [showPolicy, setShowPolicy] = useState(false);
  const [error, setError] = useState('');

  const reqs = useMemo(() => [
    { label: 'At least 8 characters', met: password.length >= 8 },
    { label: 'One uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'One lowercase letter', met: /[a-z]/.test(password) },
    { label: 'One number or special character', met: /[0-9!@#$%^&*(),.?":{}|<>_\-+=/[\]\\;'`~]/.test(password) },
  ], [password]);

  const allMet = reqs.every(r => r.met);

  const validate = () => {
    if (!name.trim()) return 'Please enter your name.';
    if (contactMethod === 'email') {
      if (!email.includes('@')) return 'Email must contain an "@".';
    } else {
      const digits = phone.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 11) return 'Phone number must be 10–11 digits.';
    }
    const users = JSON.parse(localStorage.getItem('safelyf_users') || '[]');
    if (users.some(u => u.username === username)) return 'That username is already taken.';
    if (!allMet) return 'Please meet all password requirements.';
    if (password !== confirm) return 'Passwords do not match.';
    if (!agree) return 'Please agree to the privacy policy.';
    return '';
  };

  const submit = (e) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setError('');
    signup({ name, email, phone: contactMethod === 'phone' ? phone : '', username, password });
    nav('/account-success');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-cyan-50 py-10 px-6">
      <div className="max-w-md mx-auto">
        <div className="flex justify-center mb-6"><BrandLogo /></div>
        <h1 className="text-2xl font-bold text-center text-slate-900 mb-1">Create your account</h1>
        <p className="text-center text-slate-500 text-sm mb-8">Join the SafeLyf family</p>

        <form onSubmit={submit} className="space-y-4 bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div>
            <label className="text-sm font-medium text-slate-700">Full name</label>
            <input value={name} onChange={e => setName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              placeholder="Jordan Avery" />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">Contact method</label>
            <div className="flex gap-2 mt-1.5">
              <button type="button" onClick={() => setContactMethod('email')}
                className={`flex-1 rounded-xl py-2.5 text-sm font-medium border ${contactMethod === 'email' ? 'border-sky-400 bg-sky-50 text-sky-700' : 'border-slate-200 text-slate-500'}`}>Email</button>
              <button type="button" onClick={() => setContactMethod('phone')}
                className={`flex-1 rounded-xl py-2.5 text-sm font-medium border ${contactMethod === 'phone' ? 'border-sky-400 bg-sky-50 text-sky-700' : 'border-slate-200 text-slate-500'}`}>Phone</button>
            </div>
          </div>

          {contactMethod === 'email' ? (
            <div>
              <label className="text-sm font-medium text-slate-700">Email</label>
              <input value={email} onChange={e => setEmail(e.target.value)} type="email"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                placeholder="you@example.com" />
            </div>
          ) : (
            <div>
              <label className="text-sm font-medium text-slate-700">Phone number</label>
              <input value={phone} onChange={e => setPhone(e.target.value)} inputMode="tel"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                placeholder="5551234567" />
            </div>
          )}

          <div>
            <label className="text-sm font-medium text-slate-700">Username</label>
            <input value={username} onChange={e => setUsername(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              placeholder="Choose a unique username" />
          </div>

          {/* Password requirements checklist */}
          <div className="rounded-xl bg-slate-50 p-3 space-y-1.5">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Password requirements</p>
            {reqs.map(r => (
              <div key={r.label} className="flex items-center gap-2 text-sm transition-colors">
                <span className={`flex items-center justify-center w-4 h-4 rounded-full ${r.met ? 'bg-green-500 text-white' : 'bg-slate-200 text-transparent'}`}>
                  {r.met && <Check size={12} />}
                </span>
                <span className={r.met ? 'text-green-600 font-medium' : 'text-slate-400'}>{r.label}</span>
              </div>
            ))}
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">Password</label>
            <div className="relative mt-1.5">
              <input type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 pr-11 text-slate-900 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                placeholder="Create a password" />
              <button type="button" onClick={() => setShow(!show)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">Confirm password</label>
            <input type={show ? 'text' : 'password'} value={confirm} onChange={e => setConfirm(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              placeholder="Re-type your password" />
          </div>

          <div className="flex items-start gap-2.5">
            <button type="button" onClick={() => setAgree(!agree)}
              className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 ${agree ? 'bg-sky-500 border-sky-500 text-white' : 'border-slate-300 bg-white'}`}>
              {agree && <Check size={14} />}
            </button>
            <span className="text-sm text-slate-600">
              I agree to the{' '}
              <button type="button" onClick={() => setShowPolicy(true)} className="text-sky-600 font-medium hover:underline">privacy policy</button>.
            </span>
          </div>

          {error && <p className="text-sm text-red-500 font-medium">{error}</p>}

          <button type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-sky-500 to-cyan-600 text-white font-semibold py-3 flex items-center justify-center gap-2 shadow-lg shadow-sky-500/25">
            <UserPlus size={18} /> Sign Up
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-sky-600 font-semibold hover:underline">Log in</Link>
        </p>
      </div>

      {showPolicy && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-6" onClick={() => setShowPolicy(false)}>
          <div className="bg-white rounded-2xl max-w-md max-h-[80vh] overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="text-sky-500" />
              <h2 className="text-lg font-bold text-slate-900">Privacy Policy</h2>
            </div>
            <div className="text-sm text-slate-600 space-y-3">
              <p>SafeLyf collects and processes the following data to provide health and safety insights:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li><b>GPS location</b> — used by BreatheSafe to pull hyperlocal air-quality and wildfire data, and to tag exposure events with location.</li>
                <li><b>Water intake data</b> — tracked automatically by SipSafe via Bluetooth to log hydration.</li>
                <li><b>Air quality readings</b> — PM2.5 levels and cap-open events from BreatheSafe.</li>
                <li><b>Noise exposure data</b> — decibel levels and exposure events from HearSafe.</li>
                <li><b>Device filter &amp; cartridge status</b> — to remind you of replacements.</li>
                <li><b>Family plan</b> — parents may supervise their children's hydration, air, and noise data as described during setup.</li>
              </ul>
              <p>Your data is stored securely and never sold. You can request deletion at any time. By creating an account you consent to this data collection.</p>
            </div>
            <button onClick={() => setShowPolicy(false)} className="mt-5 w-full rounded-xl bg-slate-900 text-white font-medium py-2.5">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}