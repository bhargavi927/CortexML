import React, { useState } from 'react';

const RegressionEquation = ({ equation, coefficients, intercept }) => {
  const [copied, setCopied] = useState(false);
  if (!equation) return null;

  const copy = () => {
    navigator.clipboard.writeText(equation).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div className="bg-[var(--bg-secondary)] p-6 rounded-3xl border border-[var(--border-primary)] shadow-2xl relative overflow-hidden">
      <div className="absolute -top-12 -right-12 w-40 h-40 bg-[var(--accent-primary)] opacity-[0.08] rounded-full blur-3xl"></div>
      <div className="flex items-center gap-3 mb-4 relative">
        <div className="w-1 h-6 bg-[var(--accent-primary)] rounded-full"></div>
        <h3 className="text-[11px] font-black uppercase tracking-widest">Regression Equation</h3>
        <button
          onClick={copy}
          className="ml-auto px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest bg-[var(--bg-primary)] border border-[var(--border-primary)] hover:border-[var(--accent-primary)]/50 transition-all"
        >
          {copied ? '✓ Copied' : 'Copy'}
        </button>
      </div>
      <div className="font-mono text-[12px] leading-relaxed bg-[var(--bg-primary)]/60 border border-[var(--border-primary)] rounded-2xl p-5 overflow-x-auto custom-scrollbar">
        <span className="text-[var(--accent-primary)] font-black">{equation}</span>
      </div>
      {coefficients?.length > 0 && (
        <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-2 text-[10px]">
          {intercept !== null && intercept !== undefined && (
            <div className="px-3 py-2 rounded-lg bg-[var(--bg-primary)]/40 border border-[var(--border-primary)]">
              <div className="text-[8px] font-black uppercase tracking-widest text-[var(--text-secondary)]">Intercept</div>
              <div className="font-mono font-black text-[#3b82f6]">{Number(intercept).toFixed(4)}</div>
            </div>
          )}
          {coefficients.slice(0, 5).map((c, i) => (
            <div key={i} className="px-3 py-2 rounded-lg bg-[var(--bg-primary)]/40 border border-[var(--border-primary)]">
              <div className="text-[8px] font-black uppercase tracking-widest text-[var(--text-secondary)] truncate" title={c.feature}>{c.feature}</div>
              <div className="font-mono font-black" style={{ color: c.coef >= 0 ? '#3b82f6' : '#ef4444' }}>{c.coef >= 0 ? '+' : ''}{c.coef.toFixed(4)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RegressionEquation;
