import React from 'react';

const TrainTestCards = ({ best, problemType, splitInfo }) => {
  if (!best || !best.train_metrics) return null;
  const train = best.train_metrics;
  const isClf = problemType === 'classification';
  const hasSplitInfo = Boolean(splitInfo?.train_rows || splitInfo?.test_rows);

  const rows = isClf
    ? [
        { key: 'accuracy', label: 'Accuracy' },
        { key: 'precision', label: 'Precision' },
        { key: 'recall', label: 'Recall' },
        { key: 'f1_score', label: 'F1 Score' },
      ]
    : [
        { key: 'r2_score', label: 'R² Score' },
        { key: 'mae', label: 'MAE' },
        { key: 'mse', label: 'MSE' },
        { key: 'rmse', label: 'RMSE' },
      ];

  return (
    <div className="bg-[var(--bg-secondary)] p-6 rounded-3xl border border-[var(--border-primary)] shadow-2xl">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-1 h-6 bg-[var(--accent-primary)] rounded-full"></div>
        <h3 className="text-[11px] font-black uppercase tracking-widest">Train vs Test Performance</h3>
        <span className="ml-auto text-[9px] font-black uppercase tracking-widest text-[var(--text-secondary)]">{best.name}</span>
      </div>
      {hasSplitInfo && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          <div className="rounded-xl bg-[var(--bg-primary)]/40 border border-[var(--border-primary)] p-4">
            <div className="text-[9px] font-black uppercase tracking-widest text-[var(--text-secondary)]">Training Sample</div>
            <div className="mt-1 text-xl font-mono font-black text-[#3b82f6]">
              {Number(splitInfo.train_percentage || 0).toFixed(0)}%
            </div>
            <div className="text-[10px] font-bold text-[var(--text-secondary)]">{splitInfo.train_rows} rows used for fit</div>
          </div>
          <div className="rounded-xl bg-[var(--bg-primary)]/40 border border-[var(--border-primary)] p-4">
            <div className="text-[9px] font-black uppercase tracking-widest text-[var(--text-secondary)]">Testing Sample</div>
            <div className="mt-1 text-xl font-mono font-black text-[var(--accent-primary)]">
              {Number(splitInfo.test_percentage || 0).toFixed(0)}%
            </div>
            <div className="text-[10px] font-bold text-[var(--text-secondary)]">{splitInfo.test_rows} held-out rows</div>
          </div>
        </div>
      )}
      <div className="space-y-3">
        {rows.map(r => {
          const tr = Number(train[r.key] || 0);
          const te = Number(best[r.key] || 0);
          const gap = tr - te;
          const isLowerBetter = !isClf && r.key !== 'r2_score';
          const healthy = isLowerBetter ? Math.abs(gap) < Math.max(tr, te) * 0.3 : Math.abs(gap) < 0.1;
          return (
            <div key={r.key} className="grid grid-cols-12 gap-3 items-center p-3 rounded-xl bg-[var(--bg-primary)]/40 border border-[var(--border-primary)]">
              <div className="col-span-3 text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)]">{r.label}</div>
              <div className="col-span-3">
                <div className="text-[9px] font-bold uppercase text-[var(--text-secondary)]">Train</div>
                <div className="text-base font-mono font-black text-[#3b82f6]">{tr.toFixed(4)}</div>
              </div>
              <div className="col-span-3">
                <div className="text-[9px] font-bold uppercase text-[var(--text-secondary)]">Test</div>
                <div className="text-base font-mono font-black text-[var(--accent-primary)]">{te.toFixed(4)}</div>
              </div>
              <div className="col-span-3 text-right">
                <div className="text-[9px] font-bold uppercase text-[var(--text-secondary)]">Δ Gap</div>
                <div className="text-base font-mono font-black" style={{ color: healthy ? '#10b981' : '#f59e0b' }}>
                  {gap >= 0 ? '+' : ''}{gap.toFixed(4)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TrainTestCards;
