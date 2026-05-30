import React from 'react';

const Shimmer = ({ className = '', style = {} }) => (
  <div
    className={`relative overflow-hidden rounded-2xl bg-[var(--bg-primary)]/60 border border-[var(--border-primary)] ${className}`}
    style={style}
  >
    <div
      className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_infinite]"
      style={{
        background: 'linear-gradient(90deg, transparent, rgba(59,130,246,0.15), transparent)',
      }}
    ></div>
  </div>
);

const PremiumLoader = () => (
  <div className="space-y-6 animate-in fade-in duration-500">
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {[0, 1, 2, 3].map(i => (
        <Shimmer key={i} className="h-24" />
      ))}
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Shimmer className="h-56" />
      <Shimmer className="h-56" />
    </div>
    <Shimmer className="h-40" />
  </div>
);

export default PremiumLoader;
