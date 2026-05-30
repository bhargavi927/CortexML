import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Sun, Moon, ArrowLeft, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.07, duration: 0.5, ease: [0.16, 1, 0.3, 1] }
  })
};
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.07 } } };

export default function Login() {
  const [theme, setTheme] = useState(() => localStorage.getItem('cortex-theme') || 'dark');
  const [showPw, setShowPw] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', remember: false });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn, user } = useAuth();

  // If already logged in, bounce to dashboard
  useEffect(() => {
    if (user) {
      const redirect = location.state?.from?.pathname || '/dashboard';
      navigate(redirect, { replace: true });
    }
  }, [user, navigate, location.state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('cortex-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const { error } = await signIn(form.email.trim(), form.password);
      if (error) {
        setErrorMsg(error.message || 'Unable to sign in. Please try again.');
        return;
      }
      const redirect = location.state?.from?.pathname || '/dashboard';
      navigate(redirect, { replace: true });
    } catch (err) {
      setErrorMsg(err?.message || 'Unexpected error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex overflow-hidden">
      {/* Neural background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="absolute -top-40 left-1/4 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-indigo-600/4 rounded-full blur-3xl" />
        <div className="absolute inset-0 cortex-neural-grid opacity-[0.02]" />
      </div>

      {/* Left decorative panel — desktop only */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col items-center justify-center p-12 border-r border-[var(--border-primary)]">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--accent-primary)]/6 to-transparent pointer-events-none" />
        <div className="relative max-w-sm text-center">
          <Link to="/" className="inline-flex text-lg font-black tracking-tight mb-10 hover:opacity-80 transition-opacity">
            CORTEX<span className="text-[var(--accent-primary)]">ML</span>
          </Link>
          <div className="mb-8 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-secondary)]/60 backdrop-blur-sm p-6">
            <div className="text-[9px] font-black uppercase tracking-widest text-[var(--accent-primary)] mb-2">Live Pipeline</div>
            <div className="grid grid-cols-3 gap-2 mb-4">
              {['Upload', 'Train', 'Results'].map((label, i) => (
                <div key={i} className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)]/60 p-3 text-center">
                  <div className="text-[8px] font-bold text-[var(--text-secondary)] mb-0.5">Step 0{i+1}</div>
                  <div className="text-[10px] font-black">{label}</div>
                </div>
              ))}
            </div>
            <div className="text-[10px] text-[var(--text-secondary)] font-mono leading-relaxed opacity-70 text-left">
              <div>{'>'} profiling dataset...</div>
              <div>{'>'} training RF · XGB · LR...</div>
              <div className="text-[var(--accent-primary)]">{'>'} leaderboard ready ✓</div>
            </div>
          </div>
          <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
            From raw datasets to intelligent predictions in seconds —
            a fully orchestrated AutoML pipeline.
          </p>
        </div>
      </div>

      {/* Right: login form */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 relative">
        {/* Top bar */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
            <ArrowLeft size={12} /> Back
          </Link>
          <button onClick={toggleTheme}
            className="p-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)]/40 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all">
            {theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}
          </button>
        </div>

        <motion.div initial="hidden" animate="visible" variants={stagger} className="w-full max-w-sm">
          {/* Header */}
          <motion.div variants={fadeUp} className="mb-8 text-center lg:text-left">
            <div className="lg:hidden text-base font-black tracking-tight mb-1">
              CORTEX<span className="text-[var(--accent-primary)]">ML</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight mb-1">Welcome back</h1>
            <p className="text-[11px] text-[var(--text-secondary)]">Sign in to your CortexML account</p>
          </motion.div>

          {/* Card */}
          <motion.form variants={stagger} onSubmit={handleSubmit}
            className="rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-secondary)]/60 backdrop-blur-xl p-6 flex flex-col gap-4 shadow-xl shadow-black/20">

            {/* Social login */}
            <motion.div variants={fadeUp} className="flex flex-col gap-2">
              {['Continue with Google', 'Continue with GitHub'].map((label, i) => (
                <button key={i} type="button"
                  className="w-full py-2.5 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)]/50 text-[11px] font-bold text-[var(--text-secondary)]
                             hover:text-[var(--text-primary)] hover:border-[var(--accent-primary)]/30 transition-all">
                  {label}
                </button>
              ))}
            </motion.div>

            {/* Divider */}
            <motion.div variants={fadeUp} className="flex items-center gap-3">
              <div className="flex-1 h-px bg-[var(--border-primary)]" />
              <span className="text-[9px] font-bold uppercase tracking-widest text-[var(--text-secondary)]">or</span>
              <div className="flex-1 h-px bg-[var(--border-primary)]" />
            </motion.div>

            {/* Email */}
            <motion.div variants={fadeUp} className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)]">Email</label>
              <input
                type="email" required
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="you@example.com"
                className="cortex-input w-full px-3.5 py-2.5 rounded-xl text-[12px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] outline-none"
              />
            </motion.div>

            {/* Password */}
            <motion.div variants={fadeUp} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)]">Password</label>
                <button type="button" className="text-[10px] text-[var(--accent-primary)] hover:opacity-70 transition-opacity font-bold">
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'} required
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••"
                  className="cortex-input w-full px-3.5 py-2.5 pr-10 rounded-xl text-[12px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] outline-none"
                />
                <button type="button" onClick={() => setShowPw(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                  {showPw ? <EyeOff size={13} /> : <Eye size={13} />}
                </button>
              </div>
            </motion.div>

            {/* Remember me */}
            <motion.label variants={fadeUp} className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.remember}
                onChange={e => setForm(f => ({ ...f, remember: e.target.checked }))}
                className="w-3.5 h-3.5 accent-[var(--accent-primary)] rounded"
              />
              <span className="text-[10px] text-[var(--text-secondary)]">Remember me for 30 days</span>
            </motion.label>

            {/* Submit */}
            <motion.button variants={fadeUp} type="submit" disabled={submitting}
              className="cortex-cta w-full py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-widest text-white mt-1 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              {submitting && <Loader2 size={13} className="animate-spin" />}
              {submitting ? 'Signing In…' : 'Sign In'}
            </motion.button>

            {errorMsg && (
              <motion.div variants={fadeUp}
                className="text-[10px] text-red-400 bg-red-500/8 border border-red-500/25 rounded-lg px-3 py-2 text-center">
                {errorMsg}
              </motion.div>
            )}
          </motion.form>

          {/* Sign up link */}
          <motion.p variants={fadeUp} className="text-center mt-5 text-[10px] text-[var(--text-secondary)]">
            Don't have an account?{' '}
            <Link to="/signup" className="text-[var(--accent-primary)] font-bold hover:opacity-70 transition-opacity">
              Create one
            </Link>
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}
