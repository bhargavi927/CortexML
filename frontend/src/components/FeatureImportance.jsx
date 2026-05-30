import React from 'react';

const FeatureImportance = ({ items, mode = 'importance' }) => {
  if (!items || !items.length) return null;
  const top = items.slice(0, 8);
  const max = Math.max(...top.map(x => Math.abs(mode === 'coef' ? x.coef : x.importance))) || 1;

  return (
    <div className="bg-[var(--bg-secondary)] p-6 rounded-3xl border border-[var(--border-primary)] shadow-2xl">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-1 h-6 bg-[var(--accent-primary)] rounded-full"></div>
        <h3 className="text-[11px] font-black uppercase tracking-widest">
          {mode === 'coef' ? 'Linear Coefficients' : 'Feature Importance'}
        </h3>
        <span className="ml-auto text-[9px] font-black uppercase tracking-widest text-[var(--text-secondary)]">Top {top.length}</span>
      </div>
      <div className="space-y-2.5">
        {top.map((item, i) => {
          const value = mode === 'coef' ? item.coef : item.importance;
          const pct = (Math.abs(value) / max) * 100;
          const positive = value >= 0;
          return (
            <div key={i} className="group">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold text-[var(--text-primary)] truncate max-w-[60%]" title={item.feature}>{item.feature}</span>
                <span className="text-[10px] font-mono font-black" style={{ color: positive ? '#3b82f6' : '#ef4444' }}>
                  {value >= 0 ? '+' : ''}{value.toFixed(4)}
                </span>
              </div>
              <div className="h-2 bg-[var(--bg-primary)] rounded-full overflow-hidden border border-[var(--border-primary)]">
                <div
                  className="h-full rounded-full transition-all duration-500 group-hover:opacity-90"
                  style={{
                    width: `${pct}%`,
                    background: positive
                      ? 'linear-gradient(90deg, rgba(59,130,246,0.4), #3b82f6)'
                      : 'linear-gradient(90deg, rgba(239,68,68,0.4), #ef4444)',
                    boxShadow: positive ? '0 0 8px rgba(59,130,246,0.4)' : '0 0 8px rgba(239,68,68,0.4)',
                  }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FeatureImportance;
