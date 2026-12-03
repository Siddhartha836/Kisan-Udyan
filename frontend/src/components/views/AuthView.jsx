import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  Sprout, LogIn, UserPlus, ShieldAlert, Phone, Mail,
  CheckCircle2, MessageSquare, KeyRound, Eye, EyeOff,
  Leaf, BarChart3, Brain, ArrowRight
} from 'lucide-react';

const FEATURES = [
  { icon: BarChart3, title: 'AI-Powered Analytics', desc: 'Longitudinal skill & income intelligence across all Indian states' },
  { icon: Brain, title: 'ML Outcome Predictor', desc: 'Predict farmer livelihood outcomes with explainable AI (XAI)' },
  { icon: Leaf, title: 'Skill Gap Engine', desc: 'Auto-detect training needs and match to certified programs' },
];

const STATS = [
  { value: '60+', label: 'Farmers Profiled' },
  { value: '7+', label: 'Skill Domains' },
  { value: '95%', label: 'Model Accuracy' },
];

export default function AuthView() {
  const [authMode, setAuthMode] = useState('STANDARD');

  // Standard Login / Register form
  const [username, setUsername] = useState('farmer1');
  const [password, setPassword] = useState('password123');
  const [showPass, setShowPass] = useState(false);
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('+91 98765 43210');
  const [role, setRole] = useState('FARMER');

  // Phone OTP State
  const [otpPhone, setOtpPhone] = useState('+91 98765 43210');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpHint, setOtpHint] = useState('');

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, register, loginWithGoogle, requestOTP, verifyOTP } = useAuth();
  const navigate = useNavigate();

  const handleStandardSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setIsSubmitting(true);
    try {
      if (authMode === 'STANDARD') {
        await login({ username, password });
      } else if (authMode === 'REGISTER') {
        await register({ username, email, first_name: firstName, last_name: lastName, phone, role, password });
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.detail || 'Authentication failed. Please check credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setNotice('');
    setIsSubmitting(true);
    try {
      const mockGooglePayload = {
        email: email || 'farmer.google@gmail.com',
        name: 'Rajesh Farmer',
        google_id: `GOOG-UID-${Math.floor(Math.random() * 899999 + 100000)}`,
        avatar_url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=150'
      };
      await loginWithGoogle(mockGooglePayload);
      setNotice('Signed in with Google! Security notification sent to Gmail.');
      setTimeout(() => navigate('/dashboard'), 800);
    } catch (err) {
      setError(err.response?.data?.error || 'Google Authentication failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setIsSubmitting(true);
    try {
      const res = await requestOTP(otpPhone);
      setOtpSent(true);
      setOtpHint(res.demo_otp_hint || '');
      setNotice(`OTP sent to ${otpPhone}! (Ref: ${res.sms_dispatch_ref})`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send OTP. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setIsSubmitting(true);
    try {
      await verifyOTP(otpPhone, otpCode);
      setTimeout(() => navigate('/dashboard'), 600);
    } catch (err) {
      setError(err.response?.data?.error || 'OTP verification failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'linear-gradient(135deg, #0f4c2a 0%, #166534 40%, #14532d 70%, #052e16 100%)' }}>
      {/* Left Panel — Brand & Features */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-20 left-20 w-64 h-64 rounded-full" style={{ background: 'radial-gradient(circle, #4ade80, transparent)' }} />
          <div className="absolute bottom-32 right-10 w-48 h-48 rounded-full" style={{ background: 'radial-gradient(circle, #86efac, transparent)' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full" style={{ background: 'radial-gradient(circle, #16a34a22, transparent)' }} />
        </div>

        {/* Brand Header */}
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-900/50">
              <Sprout className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-xl leading-tight">Kisan Udyan</h1>
              <p className="text-emerald-300 text-xs font-semibold tracking-widest uppercase">KisanSkill360 Platform</p>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-white text-4xl font-black leading-tight mb-3">
              Empowering India's<br />
              <span className="text-emerald-300">Rural Workforce</span><br />
              with AI Intelligence
            </h2>
            <p className="text-emerald-100/80 text-sm leading-relaxed max-w-sm">
              Real-time farmer skill assessment, longitudinal income tracking, and AI-powered training recommendations across all Indian states.
            </p>
          </div>

          {/* Stats */}
          <div className="flex gap-6 mb-10">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-black text-white">{stat.value}</div>
                <div className="text-emerald-300 text-xs font-semibold mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Feature Cards */}
          <div className="space-y-3">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="flex items-start gap-3 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/30 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4 text-emerald-300" />
                  </div>
                  <div>
                    <div className="text-white text-sm font-bold">{feat.title}</div>
                    <div className="text-emerald-200/70 text-xs">{feat.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 text-emerald-400/60 text-xs">
          © 2025 Kisan Udyan — Government of India Agri-Tech Initiative
        </div>
      </div>

      {/* Right Panel — Auth Forms */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-10" style={{ background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)' }}>
        <div className="w-full max-w-md">
          {/* Mobile Brand */}
          <div className="lg:hidden text-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500 flex items-center justify-center mx-auto shadow-lg mb-3">
              <Sprout className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-white font-bold text-2xl">Kisan Udyan</h1>
            <p className="text-emerald-300 text-xs font-semibold">KisanSkill360 Platform</p>
          </div>

          {/* Auth Card */}
          <div className="rounded-2xl p-7 shadow-2xl" style={{ background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(20px)' }}>
            {/* Heading */}
            <div className="mb-5">
              <h2 className="text-slate-900 font-black text-xl">
                {authMode === 'REGISTER' ? 'Create Account' : authMode === 'PHONE_OTP' ? 'Phone Login' : 'Welcome Back'}
              </h2>
              <p className="text-slate-500 text-xs mt-0.5">
                {authMode === 'REGISTER' ? 'Join the farmer intelligence network' : 'Sign in to your farmer intelligence portal'}
              </p>
            </div>

            {/* Tab Switcher */}
            <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold mb-4">
              {[
                { id: 'STANDARD', label: 'Password' },
                { id: 'PHONE_OTP', label: 'Phone OTP' },
                { id: 'REGISTER', label: 'Register' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => { setAuthMode(tab.id); setError(''); setNotice(''); }}
                  className={`flex-1 py-2 rounded-lg transition-all duration-200 ${authMode === tab.id
                    ? 'bg-white text-emerald-700 shadow-sm font-extrabold'
                    : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Banners */}
            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 text-red-500" />
                <span>{error}</span>
              </div>
            )}
            {notice && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{notice}</span>
              </div>
            )}

            {/* Google Button */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 bg-white border-2 border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-xs flex items-center justify-center gap-2.5 transition-all duration-200 mb-4"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              <span>Continue with Google Account</span>
            </button>

            <div className="flex items-center gap-2 text-[10px] text-slate-400 font-semibold uppercase mb-4">
              <span className="h-px bg-slate-200 flex-1" />
              <span>or</span>
              <span className="h-px bg-slate-200 flex-1" />
            </div>

            {/* Phone OTP Tab */}
            {authMode === 'PHONE_OTP' && (
              <div className="space-y-3 text-xs">
                {!otpSent ? (
                  <form onSubmit={handleSendOTP} className="space-y-3">
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1 flex items-center justify-between">
                        <span>Mobile Number</span>
                        <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                          <MessageSquare className="w-3 h-3" /> SMS OTP
                        </span>
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="text" required value={otpPhone}
                          onChange={(e) => setOtpPhone(e.target.value)}
                          placeholder="+91 98765 43210"
                          className="w-full pl-9 p-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 transition-colors"
                        />
                      </div>
                    </div>
                    <button type="submit" disabled={isSubmitting}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl transition-colors text-xs flex items-center justify-center gap-2">
                      <Phone className="w-4 h-4" />
                      {isSubmitting ? 'Sending...' : 'Send OTP to Phone'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOTP} className="space-y-3">
                    <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100">
                      <div className="flex items-center justify-between text-emerald-800 font-bold text-xs">
                        <span>OTP sent to {otpPhone}</span>
                        <span className="text-[10px] bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded">5 min</span>
                      </div>
                      {otpHint && (
                        <p className="text-[11px] text-emerald-700 mt-1">
                          Demo OTP: <strong className="tracking-widest">{otpHint}</strong>
                        </p>
                      )}
                    </div>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text" maxLength={6} required value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="Enter 6-digit OTP"
                        className="w-full pl-9 p-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl font-bold tracking-widest text-center text-sm focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setOtpSent(false)}
                        className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 rounded-xl text-xs">
                        Change Number
                      </button>
                      <button type="submit" disabled={isSubmitting}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        {isSubmitting ? 'Verifying...' : 'Verify & Login'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* Standard & Register Forms */}
            {(authMode === 'STANDARD' || authMode === 'REGISTER') && (
              <form onSubmit={handleStandardSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Username / Email</label>
                  <input type="text" required value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 transition-colors"
                    placeholder="Enter username or email"
                  />
                </div>

                {authMode === 'REGISTER' && (
                  <>
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1 flex items-center justify-between">
                        <span>Email Address</span>
                        <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                          <Mail className="w-3 h-3" /> Gmail Alert
                        </span>
                      </label>
                      <input type="email" required value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="farmer@gmail.com"
                        className="w-full p-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 transition-colors"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">First Name</label>
                        <input type="text" required value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          className="w-full p-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">Last Name</label>
                        <input type="text" required value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          className="w-full p-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">Role</label>
                        <select value={role} onChange={(e) => setRole(e.target.value)}
                          className="w-full p-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl font-semibold text-slate-800 focus:outline-none focus:border-emerald-500">
                          <option value="FARMER">Farmer</option>
                          <option value="PROVIDER">Training Provider</option>
                          <option value="DISTRICT_ADMIN">District Admin</option>
                          <option value="STATE_ADMIN">State Admin</option>
                        </select>
                      </div>
                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">Phone Number</label>
                        <input type="text" value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 98765 43210"
                          className="w-full p-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Password</label>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'} required value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full p-2.5 pr-10 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 transition-colors"
                      placeholder="Enter password"
                    />
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 transition-colors">
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={isSubmitting}
                  className="w-full mt-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold py-3 rounded-xl transition-all duration-200 text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30">
                  {authMode === 'STANDARD'
                    ? <><LogIn className="w-4 h-4" /> {isSubmitting ? 'Signing in...' : 'Sign In to Portal'}</>
                    : <><UserPlus className="w-4 h-4" /> {isSubmitting ? 'Creating Account...' : 'Create Account'}</>
                  }
                </button>

                {authMode === 'STANDARD' && (
                  <p className="text-center text-slate-500 text-[11px] pt-1">
                    Test credentials: <span className="font-bold text-emerald-700">farmer1</span> / <span className="font-bold text-emerald-700">password123</span>
                    <br />
                    Admin: <span className="font-bold text-emerald-700">superadmin</span> / <span className="font-bold text-emerald-700">Admin@1234</span>
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
