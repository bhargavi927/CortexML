import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, BarChart2, Upload, Zap, Shield, Layers,
  ArrowRight, ChevronRight, Menu, X, Star,
  Sun, Moon
} from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.09, duration: 0.55, ease: [0.16, 1, 0.3, 1] }
  })
};

const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.09 } } };

export default function Landing() {
  const [theme, setTheme] = useState(() => localStorage.getItem('cortex-theme') || 'dark');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('cortex-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  const features = [
    { icon: <Upload size={18} />, title: 'Dataset Profiling', desc: 'Auto-detects column types, missing values, and optimal target vectors from any CSV.' },
    { icon: <Brain size={18} />, title: 'AutoML Pipeline', desc: 'Three algorithms train in parallel with sensible defaults — zero configuration needed.' },
    { icon: <BarChart2 size={18} />, title: 'Visual Analytics', desc: 'Ranked leaderboards, prediction charts, and exportable JSON results in seconds.' },
    { icon: <Zap size={18} />, title: 'Instant Inference', desc: 'Run live predictions against trained models directly from the dashboard.' },
    { icon: <Layers size={18} />, title: 'Auto Task Detection', desc: 'CortexML auto-detects classification or regression and picks the right metrics.' },
    { icon: <Shield size={18} />, title: 'Production Ready', desc: 'Export models and predictions as structured JSON ready for any downstream system.' },
  ];

  const steps = [
    { step: '01', title: 'Upload Dataset', desc: 'Drop a CSV. CortexML profiles each column, flags missing data, and detects the best target type automatically.' },
    { step: '02', title: 'Train Models', desc: 'Three algorithms train in parallel with sensible defaults. Watch the live console reveal every signal.' },
    { step: '03', title: 'View Results', desc: 'A ranked leaderboard, visualized predictions, and exportable JSON — production-ready in seconds.' },
  ];

  const testimonials = [
    { name: 'Aisha Patel', role: 'ML Engineer · Fintech', quote: 'CortexML cut our experiment cycle from days to minutes. The AutoML pipeline just works.' },
    { name: 'James Okoye', role: 'Data Scientist · Healthcare', quote: 'Clean UI, zero boilerplate. I had a trained model and leaderboard in under 5 minutes.' },
    { name: 'Sara Lindström', role: 'Startup Founder · SaaS', quote: 'Finally an ML platform that feels like it was designed by someone who cares about UX.' },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] overflow-x-hidden">
      {/* Neural background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="absolute -top-60 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-blue-600/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -right-40 w-[400px] h-[400px] bg-cyan-500/3 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-indigo-600/3 rounded-full blur-3xl" />
        <div className="absolute inset-0 cortex-neural-grid opacity-[0.025]" />
      </div>

      {/* ── NAVBAR ── */}
      <header className="fixed top-0 inset-x-0 z-50 backdrop-blur-xl bg-[var(--bg-primary)]/80 border-b border-[var(--border-primary)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <Link to="/" className="text-sm font-black tracking-tight">
            CORTEX<span className="text-[var(--accent-primary)]">ML</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)]">
            {['Features', 'Workflow', 'Testimonials'].map(item => (
              <a key={item} href={`#${item.toLowerCase()}`}
                className="hover:text-[var(--text-primary)] transition-colors duration-200">{item}</a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2">
            <button onClick={toggleTheme}
              className="p-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)]/40 hover:border-[var(--accent-primary)]/40 transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              {theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}
            </button>
            <Link to="/login"
              className="px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest border border-[var(--border-primary)] rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-primary)]/40 transition-all">
              Login
            </Link>
            <Link to="/signup"
              className="px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest bg-[var(--accent-primary)] text-white rounded-lg hover:bg-blue-500 transition-all">
              Sign Up
            </Link>
          </div>

          {/* Mobile */}
          <div className="flex md:hidden items-center gap-2">
            <button onClick={toggleTheme} className="p-2 text-[var(--text-secondary)]">
              {theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}
            </button>
            <button onClick={() => setMenuOpen(o => !o)} className="p-2 text-[var(--text-secondary)]">
              {menuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-[var(--border-primary)] bg-[var(--bg-primary)]/95 backdrop-blur-xl px-6 py-4 flex flex-col gap-3">
              {['Features', 'Workflow', 'Testimonials'].map(item => (
                <a key={item} href={`#${item.toLowerCase()}`} onClick={() => setMenuOpen(false)}
                  className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors py-1">{item}</a>
              ))}
              <div className="flex gap-2 pt-2">
                <Link to="/login" onClick={() => setMenuOpen(false)}
                  className="flex-1 text-center px-4 py-2 text-[10px] font-bold uppercase border border-[var(--border-primary)] rounded-lg text-[var(--text-secondary)]">Login</Link>
                <Link to="/signup" onClick={() => setMenuOpen(false)}
                  className="flex-1 text-center px-4 py-2 text-[10px] font-bold uppercase bg-[var(--accent-primary)] text-white rounded-lg">Sign Up</Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ── HERO ── */}
      <section className="relative pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div initial="hidden" animate="visible" variants={stagger} className="text-center max-w-4xl mx-auto">
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 mb-6 px-3 py-1.5 rounded-full border border-[var(--accent-primary)]/25 bg-[var(--accent-primary)]/6 text-[10px] font-bold uppercase tracking-widest text-[var(--accent-primary)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] animate-pulse" />
            AutoML Platform · Now in Beta
          </motion.div>

          <motion.h1 variants={fadeUp} className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.08] mb-5">
            Automated Machine Learning
            <br />
            <span className="cortex-title-gradient">Built for Real Workflows.</span>
          </motion.h1>

          <motion.p variants={fadeUp} className="text-[var(--text-secondary)] text-base sm:text-lg leading-relaxed mb-10 max-w-2xl mx-auto">
            Upload a CSV. CortexML profiles it, trains three models in parallel, and delivers
            a ranked leaderboard — production-ready in under a minute.
          </motion.p>

          <motion.div variants={fadeUp} className="flex flex-wrap justify-center gap-3">
            <Link to="/signup"
              className="inline-flex items-center gap-2 px-6 py-3 text-[11px] font-bold uppercase tracking-widest bg-[var(--accent-primary)] text-white rounded-xl hover:bg-blue-500 transition-all shadow-lg shadow-blue-900/20">
              Start Building <ArrowRight size={13} />
            </Link>
            <Link to="/dashboard"
              className="inline-flex items-center gap-2 px-6 py-3 text-[11px] font-bold uppercase tracking-widest border border-[var(--border-primary)] rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-primary)]/40 transition-all">
              View Dashboard <ChevronRight size={13} />
            </Link>
          </motion.div>
        </motion.div>

        {/* Dashboard preview mockup */}
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mt-16 max-w-5xl mx-auto">
          <div className="relative rounded-2xl border border-[var(--border-primary)] overflow-hidden bg-[var(--bg-secondary)]/60 backdrop-blur-xl shadow-2xl shadow-black/30">
            <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-[var(--border-primary)] bg-[var(--bg-primary)]/60">
              <span className="w-2 h-2 rounded-full bg-red-500/60" />
              <span className="w-2 h-2 rounded-full bg-yellow-500/60" />
              <span className="w-2 h-2 rounded-full bg-green-500/60" />
              <span className="ml-3 text-[9px] font-mono text-[var(--text-secondary)] tracking-widest">cortexML — dashboard</span>
            </div>
            <div className="p-5 grid grid-cols-3 gap-4 min-h-[200px]">
              <div className="col-span-1 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)]/50 p-4 flex flex-col gap-3">
                <div className="text-[8px] font-black uppercase tracking-widest text-[var(--accent-primary)]">Dataset Hub</div>
                <div className="h-7 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-primary)]" />
                <div className="h-7 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-primary)]" />
                <div className="h-9 rounded-xl bg-[var(--accent-primary)]/70 mt-auto" />
              </div>
              <div className="col-span-2 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)]/50 p-4 flex flex-col gap-3">
                <div className="text-[8px] font-black uppercase tracking-widest text-[var(--text-secondary)]">Workflow Pipeline</div>
                <div className="text-sm font-black">How CortexML Works</div>
                <div className="grid grid-cols-3 gap-2 mt-1">
                  {['Upload', 'Train', 'Results'].map((label, i) => (
                    <div key={i} className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)]/60 p-2.5 flex flex-col gap-1">
                      <div className="w-4 h-4 rounded bg-[var(--accent-primary)]/15" />
                      <div className="text-[8px] text-[var(--text-secondary)]">Step 0{i + 1}</div>
                      <div className="text-[9px] font-black">{label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={stagger}>
          <motion.div variants={fadeUp} className="text-center mb-12">
            <div className="inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-full border border-[var(--border-primary)] text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)]">
              Platform Features
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
              Everything you need to
              <span className="cortex-title-gradient"> ship ML fast.</span>
            </h2>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((f, i) => (
              <motion.div key={i} custom={i} variants={fadeUp}
                className="group relative rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-secondary)]/50 backdrop-blur-sm p-5
                           hover:border-[var(--accent-primary)]/30 hover:-translate-y-1 hover:shadow-lg hover:shadow-blue-900/8 transition-all duration-300">
                <div className="w-8 h-8 mb-3 flex items-center justify-center rounded-xl bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]">
                  {f.icon}
                </div>
                <h3 className="text-sm font-black mb-1">{f.title}</h3>
                <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── WORKFLOW ── */}
      <section id="workflow" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={stagger}>
          <motion.div variants={fadeUp} className="text-center mb-12">
            <div className="inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-full border border-[var(--accent-primary)]/25 bg-[var(--accent-primary)]/5 text-[10px] font-bold uppercase tracking-widest text-[var(--accent-primary)]">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)]" />
              Workflow Pipeline
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-3">
              How <span className="cortex-title-gradient">CortexML</span> Works
            </h2>
            <p className="text-[var(--text-secondary)] text-sm max-w-xl mx-auto">
              From raw datasets to intelligent predictions in seconds.
            </p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {steps.map((s, i) => (
              <motion.div key={i} custom={i} variants={fadeUp}
                className="group relative rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-secondary)]/50 backdrop-blur-xl p-6 overflow-hidden
                           hover:-translate-y-1 hover:border-[var(--accent-primary)]/30 transition-all duration-300">
                <div className="absolute inset-0 cortex-neural-grid opacity-[0.025] pointer-events-none" />
                <div className="cortex-step-num text-[9px] font-black uppercase mb-2">Step {s.step}</div>
                <h3 className="text-sm font-black mb-2">{s.title}</h3>
                <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section id="testimonials" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={stagger}>
          <motion.div variants={fadeUp} className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
              Trusted by <span className="cortex-title-gradient">data teams.</span>
            </h2>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {testimonials.map((t, i) => (
              <motion.div key={i} custom={i} variants={fadeUp}
                className="rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-secondary)]/50 backdrop-blur-sm p-6
                           hover:-translate-y-1 hover:border-[var(--accent-primary)]/25 transition-all duration-300">
                <div className="flex gap-0.5 mb-4">
                  {Array(5).fill(0).map((_, j) => <Star key={j} size={10} className="fill-[var(--accent-primary)] text-[var(--accent-primary)]" />)}
                </div>
                <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed mb-5 italic">"{t.quote}"</p>
                <div>
                  <div className="text-[11px] font-black">{t.name}</div>
                  <div className="text-[10px] text-[var(--text-secondary)]">{t.role}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto text-center">
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}
          className="rounded-2xl border border-[var(--accent-primary)]/18 bg-[var(--accent-primary)]/4 backdrop-blur-sm p-10">
          <h2 className="text-3xl font-black mb-3">Ready to ship ML faster?</h2>
          <p className="text-[var(--text-secondary)] text-sm mb-8">Join teams using CortexML to go from raw data to production models.</p>
          <Link to="/signup"
            className="inline-flex items-center gap-2 px-6 py-3 text-[11px] font-bold uppercase tracking-widest bg-[var(--accent-primary)] text-white rounded-xl hover:bg-blue-500 transition-all">
            Get Started Free <ArrowRight size={13} />
          </Link>
        </motion.div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-[var(--border-primary)] py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <div className="text-sm font-black tracking-tight mb-1">CORTEX<span className="text-[var(--accent-primary)]">ML</span></div>
            <div className="text-[10px] text-[var(--text-secondary)]">Automated Machine Learning Platform · v5.0</div>
          </div>
          <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)]">
            <Link to="/login" className="hover:text-[var(--text-primary)] transition-colors">Login</Link>
            <Link to="/signup" className="hover:text-[var(--text-primary)] transition-colors">Sign Up</Link>
            <Link to="/dashboard" className="hover:text-[var(--text-primary)] transition-colors">Dashboard</Link>
          </div>
          <div className="flex items-center gap-3 text-[var(--text-secondary)]">
            <a href="#" aria-label="GitHub" className="hover:text-[var(--text-primary)] transition-colors">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.021c0 4.428 2.865 8.185 6.839 9.504.5.092.682-.217.682-.482 0-.237-.009-.868-.013-1.703-2.782.605-3.369-1.342-3.369-1.342-.454-1.155-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.021C22 6.484 17.522 2 12 2z"/></svg>
            </a>
            <a href="#" aria-label="Twitter" className="hover:text-[var(--text-primary)] transition-colors">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            </a>
            <a href="#" aria-label="LinkedIn" className="hover:text-[var(--text-primary)] transition-colors">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
            </a>
          </div>
        </div>
        <div className="mt-6 pt-6 border-t border-[var(--border-primary)] text-center text-[10px] text-[var(--text-secondary)]">
          © 2026 CortexML. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
