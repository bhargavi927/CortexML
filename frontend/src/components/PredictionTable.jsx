import React, { useState, useMemo } from 'react';

const PredictionTable = ({ predictions, problemType }) => {
  const [filter, setFilter] = useState('all'); // all | correct | wrong
  const [limit, setLimit] = useState(20);

  const rows = useMemo(() => {
    if (!predictions || !predictions.actual?.length) return [];
    return predictions.actual.map((a, i) => {
      const p = predictions.predicted[i];
      let correct, error;
      if (problemType === 'classification') {
        correct = String(a) === String(p);
      } else {
        error = Number(a) - Number(p);
        correct = Math.abs(error) < (Math.abs(Number(a)) * 0.05 || 0.01);
      }
      return { idx: i, actual: a, predicted: p, correct, error };
    });
  }, [predictions, problemType]);

  const filtered = rows.filter(r => filter === 'all' || (filter === 'correct' ? r.correct : !r.correct));
  const shown = filtered.slice(0, limit);

  if (!rows.length) return null;
  const isClf = problemType === 'classification';
  const correctCount = rows.filter(r => r.correct).length;

  return (
    <div className="bg-[var(--bg-secondary)] rounded-3xl border border-[var(--border-primary)] shadow-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-[var(--border-primary)] bg-white/[0.01] flex items-center gap-3 flex-wrap">
        <div className="w-1 h-6 bg-[var(--accent-primary)] rounded-full"></div>
        <h3 className="text-[11px] font-black uppercase tracking-widest">Prediction Data Table</h3>
        <span className="text-[9px] font-black uppercase tracking-widest text-[var(--text-secondary)]">
          {correctCount}/{rows.length} {isClf ? 'correct' : 'within 5%'}
        </span>
        <div className="ml-auto flex items-center gap-2">
          {['all', 'correct', 'wrong'].map(opt => (
            <button
              key={opt}
              onClick={() => setFilter(opt)}
              className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                filter === opt
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'bg-[var(--bg-primary)] text-[var(--text-secondary)] border border-[var(--border-primary)] hover:border-[var(--accent-primary)]/50'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="text-[var(--text-secondary)] uppercase font-black tracking-widest border-b border-[var(--border-primary)] bg-black/10">
              <th className="px-6 py-3">#</th>
              <th className="px-6 py-3">Actual</th>
              <th className="px-6 py-3">Predicted</th>
              {!isClf && <th className="px-6 py-3 text-right">Error</th>}
              <th className="px-6 py-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-primary)]">
            {shown.map(r => (
              <tr key={r.idx} className="hover:bg-white/[0.02] transition-colors">
                <td className="px-6 py-3 font-mono font-black text-[var(--text-secondary)]">{r.idx + 1}</td>
                <td className="px-6 py-3 font-mono font-bold">{typeof r.actual === 'number' ? r.actual.toFixed(4) : String(r.actual)}</td>
                <td className="px-6 py-3 font-mono font-bold">{typeof r.predicted === 'number' ? Number(r.predicted).toFixed(4) : String(r.predicted)}</td>
                {!isClf && (
                  <td className="px-6 py-3 text-right font-mono font-black" style={{ color: Math.abs(r.error) < 0.001 ? '#10b981' : r.error > 0 ? '#3b82f6' : '#ef4444' }}>
                    {r.error >= 0 ? '+' : ''}{r.error.toFixed(4)}
                  </td>
                )}
                <td className="px-6 py-3 text-right">
                  <span
                    className="inline-block px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border"
                    style={{
                      color: r.correct ? '#10b981' : '#ef4444',
                      background: r.correct ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                      borderColor: r.correct ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)',
                    }}
                  >
                    {r.correct ? '✓ hit' : '✗ miss'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filtered.length > limit && (
        <div className="px-6 py-3 border-t border-[var(--border-primary)] text-center">
          <button
            onClick={() => setLimit(l => l + 20)}
            className="text-[10px] font-black uppercase tracking-widest text-[var(--accent-primary)] hover:underline"
          >
            Show 20 more · ({filtered.length - limit} hidden)
          </button>
        </div>
      )}
    </div>
  );
};

export default PredictionTable;
