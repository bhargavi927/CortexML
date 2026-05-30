import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Sun, Moon, ArrowLeft, Check, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.07, duration: 0.5, ease: [0.16, 1, 0.3, 1] }
  })
};
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.07 } } };

function getStrength(pw) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}

const strengthMeta = [
  { label: 'Weak', color: 'bg-red-500' },
  { label: 'Fair', color: 'bg-orange-400' },
  { label: 'Good', color: 'bg-yellow-400' },
  { label: 'Strong', color: 'bg-green-400' },
  { label: 'Strong', color: 'bg-green-400' },
];

export default function Signup() {
  const [theme, setTheme] = useState(() => localStorage.getItem('cortex-theme') || 'dark');
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', terms: false });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();
  const { signUp, user } = useAuth();

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true });
  }, [user, navigate]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('cortex-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  const strength = getStrength(form.password);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.includes('@')) e.email = 'Enter a valid email';
    if (form.password.length < 8) e.password = 'At least 8 characters';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    if (!form.terms) e.terms = 'Please accept the terms';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      const { data, error } = await signUp(form.email.trim(), form.password, form.name.trim());
      if (error) {
        setErrorMsg(error.message || 'Unable to create account. Please try again.');
        return;
      }
      // If email confirmation is enabled, session will be null
      if (data?.session) {
        navigate('/dashboard', { replace: true });
      } else {
        setSuccessMsg('Account created! Check your inbox to verify your email, then sign in.');
        setTimeout(() => navigate('/login', { replace: true }), 2200);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Unexpected error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const field = (key, val) => {
    setForm(f => ({ ...f, [key]: val }));
    if (errors[key]) setErrors(e => { const n = { ...e }; delete n[key]; return n; });
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex overflow-hidden">
      {/* Neural background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="absolute -top-40 right-1/4 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-600/4 rounded-full blur-3xl" />
        <div className="absolute inset-0 cortex-neural-grid opacity-[0.02]" />
      </div>

      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col items-center justify-center p-12 border-r border-[var(--border-primary)]">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--accent-primary)]/5 to-transparent pointer-events-none" />
        <div className="relative max-w-sm text-center">
          <Link to="/" className="inline-flex text-lg font-black tracking-tight mb-10 hover:opacity-80 transition-opacity">
            CORTEX<span className="text-[var(--accent-primary)]">ML</span>
          </Link>
          <div className="text-2xl font-black tracking-tight mb-3">
            Start building with<br />
            <span className="cortex-title-gradient">AutoML today.</span>
          </div>
          <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed mb-8">
            Zero config. Upload a CSV and let CortexML handle profiling, training, and evaluation.
          </p>
          <div className="space-y-2.5">
            {[
              'Automated dataset profiling',
              'Three models trained in parallel',
              'Ranked leaderboard & visual charts',
              'Production-ready JSON export',
            ].map((feat, i) => (
              <div key={i} className="flex items-center gap-2.5 text-left">
                <div className="w-4 h-4 rounded-full bg-[var(--accent-primary)]/15 flex items-center justify-center shrink-0">
                  <Check size={9} className="text-[var(--accent-primary)]" />
                </div>
                <span className="text-[11px] text-[var(--text-secondary)]">{feat}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: signup form */}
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
            <h1 className="text-2xl font-black tracking-tight mb-1">Create an account</h1>
            <p className="text-[11px] text-[var(--text-secondary)]">Start your AutoML journey in seconds</p>
          </motion.div>

          <motion.form variants={stagger} onSubmit={handleSubmit}
            className="rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-secondary)]/60 backdrop-blur-xl p-6 flex flex-col gap-4 shadow-xl shadow-black/20">

            {/* Full name */}
            <motion.div variants={fadeUp} className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)]">Full Name</label>
              <input type="text"
                value={form.name}
                onChange={e => field('name', e.target.value)}
                placeholder="Jane Smith"
                className={`cortex-input w-full px-3.5 py-2.5 rounded-xl text-[12px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] outline-none ${errors.name ? 'border-red-500/60' : ''}`}
              />
              {errors.name && <span className="text-[10px] text-red-400">{errors.name}</span>}
            </motion.div>

            {/* Email */}
            <motion.div variants={fadeUp} className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)]">Email</label>
              <input type="email"
                value={form.email}
                onChange={e => field('email', e.target.value)}
                placeholder="you@example.com"
                className={`cortex-input w-full px-3.5 py-2.5 rounded-xl text-[12px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] outline-none ${errors.email ? 'border-red-500/60' : ''}`}
              />
              {errors.email && <span className="text-[10px] text-red-400">{errors.email}</span>}
            </motion.div>

            {/* Password */}
            <motion.div variants={fadeUp} className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)]">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => field('password', e.target.value)}
                  placeholder="Min. 8 characters"
                  className={`cortex-input w-full px-3.5 py-2.5 pr-10 rounded-xl text-[12px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] outline-none ${errors.password ? 'border-red-500/60' : ''}`}
                />
                <button type="button" onClick={() => setShowPw(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                  {showPw ? <EyeOff size={13} /> : <Eye size={13} />}
                </button>
              </div>
              {/* Strength meter */}
              {form.password.length > 0 && (
                <div className="flex items-center gap-1.5 mt-0.5">
                  <div className="flex gap-1 flex-1">
                    {Array(4).fill(0).map((_, i) => (
                      <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i < strength ? strengthMeta[strength].color : 'bg-[var(--border-primary)]'}`} />
                    ))}
                  </div>
                  <span className={`text-[9px] font-bold ${strength >= 3 ? 'text-green-400' : strength >= 2 ? 'text-yellow-400' : 'text-red-400'}`}>
                    {strengthMeta[strength]?.label}
                  </span>
                </div>
              )}
              {errors.password && <span className="text-[10px] text-red-400">{errors.password}</span>}
            </motion.div>

            {/* Confirm password */}
            <motion.div variants={fadeUp} className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)]">Confirm Password</label>
              <div className="relative">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  value={form.confirm}
                  onChange={e => field('confirm', e.target.value)}
                  placeholder="Re-enter password"
                  className={`cortex-input w-full px-3.5 py-2.5 pr-10 rounded-xl text-[12px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] outline-none ${errors.confirm ? 'border-red-500/60' : ''}`}
                />
                <button type="button" onClick={() => setShowConfirm(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                  {showConfirm ? <EyeOff size={13} /> : <Eye size={13} />}
                </button>
              </div>
              {form.confirm.length > 0 && form.confirm === form.password && (
                <span className="text-[10px] text-green-400 flex items-center gap-1"><Check size={10} /> Passwords match</span>
              )}
              {errors.confirm && <span className="text-[10px] text-red-400">{errors.confirm}</span>}
            </motion.div>

            {/* Terms */}
            <motion.div variants={fadeUp} className="flex flex-col gap-1">
              <label className="flex items-start gap-2 cursor-pointer">
                <input type="checkbox" checked={form.terms}
                  onChange={e => field('terms', e.target.checked)}
                  className="mt-0.5 w-3.5 h-3.5 accent-[var(--accent-primary)] rounded shrink-0"
                />
                <span className="text-[10px] text-[var(--text-secondary)] leading-relaxed">
                  I agree to the{' '}
                  <span className="text-[var(--accent-primary)] font-bold cursor-pointer hover:opacity-70 transition-opacity">Terms of Service</span>
                  {' '}and{' '}
                  <span className="text-[var(--accent-primary)] font-bold cursor-pointer hover:opacity-70 transition-opacity">Privacy Policy</span>
                </span>
              </label>
              {errors.terms && <span className="text-[10px] text-red-400 pl-5">{errors.terms}</span>}
            </motion.div>

            {/* Submit */}
            <motion.button variants={fadeUp} type="submit" disabled={submitting}
              className="cortex-cta w-full py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-widest text-white mt-1 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              {submitting && <Loader2 size={13} className="animate-spin" />}
              {submitting ? 'Creating Account…' : 'Create Account'}
            </motion.button>

            {errorMsg && (
              <motion.div variants={fadeUp}
                className="text-[10px] text-red-400 bg-red-500/8 border border-red-500/25 rounded-lg px-3 py-2 text-center">
                {errorMsg}
              </motion.div>
            )}
            {successMsg && (
              <motion.div variants={fadeUp}
                className="text-[10px] text-green-400 bg-green-500/8 border border-green-500/25 rounded-lg px-3 py-2 text-center">
                {successMsg}
              </motion.div>
            )}
          </motion.form>

          {/* Login link */}
          <motion.p variants={fadeUp} className="text-center mt-5 text-[10px] text-[var(--text-secondary)]">
            Already have an account?{' '}
            <Link to="/login" className="text-[var(--accent-primary)] font-bold hover:opacity-70 transition-opacity">
              Sign in
            </Link>
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}
