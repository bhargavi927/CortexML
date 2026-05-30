import React from 'react';

const buildInsights = (results) => {
  const insights = [];
  if (!results || !results.best_model) return insights;
  const best = results.best_model;
  const isClf = results.problem_type === 'classification';
  const score = Number(best.score || 0);
  const train = best.train_metrics || {};

  // Overall performance
  if (isClf) {
    if (score >= 0.9) insights.push({ tone: 'good', text: `Outstanding ${(score * 100).toFixed(1)}% weighted F1. The model captures the target signal cleanly.` });
    else if (score >= 0.75) insights.push({ tone: 'good', text: `Strong ${(score * 100).toFixed(1)}% F1. Production-ready with room for tuning.` });
    else if (score >= 0.5) insights.push({ tone: 'warn', text: `Moderate ${(score * 100).toFixed(1)}% F1. Consider feature engineering or more data.` });
    else insights.push({ tone: 'bad', text: `Low ${(score * 100).toFixed(1)}% F1. The features may not carry enough signal for this target.` });
  } else {
    if (score >= 0.85) insights.push({ tone: 'good', text: `Excellent R² of ${score.toFixed(3)}. The model explains most variance in the target.` });
    else if (score >= 0.6) insights.push({ tone: 'good', text: `Solid R² of ${score.toFixed(3)}. Reasonable predictive power.` });
    else if (score >= 0.3) insights.push({ tone: 'warn', text: `Modest R² of ${score.toFixed(3)}. Non-linear features or interactions may help.` });
    else insights.push({ tone: 'bad', text: `Weak R² of ${score.toFixed(3)}. Features show limited linear/tree-based relation to the target.` });
  }

  // Overfitting check
  const trainScore = isClf ? Number(train.f1_score || 0) : Number(train.r2_score || 0);
  if (trainScore && score) {
    const gap = trainScore - score;
    if (gap > 0.2) insights.push({ tone: 'warn', text: `Train score ${trainScore.toFixed(3)} vs Test ${score.toFixed(3)} — possible overfitting. Try regularization or simpler models.` });
    else if (gap > 0.05) insights.push({ tone: 'info', text: `Small train/test gap (${gap.toFixed(3)}). Healthy generalization.` });
    else insights.push({ tone: 'good', text: `Train ≈ Test (${trainScore.toFixed(3)} vs ${score.toFixed(3)}). The model generalizes well.` });
  }

  // Best model identity
  insights.push({ tone: 'info', text: `Winner: ${best.name}. Promoted to top of the leaderboard after head-to-head evaluation.` });

  // Feature importance
  if (best.feature_importances?.length) {
    const top = best.feature_importances.slice(0, 3).map(f => f.feature).join(', ');
    insights.push({ tone: 'info', text: `Most influential features: ${top}. These drive most predictions.` });
  } else if (best.coefficients?.length) {
    const sorted = [...best.coefficients].sort((a, b) => Math.abs(b.coef) - Math.abs(a.coef)).slice(0, 3);
    insights.push({ tone: 'info', text: `Strongest linear drivers: ${sorted.map(c => c.feature).join(', ')}.` });
  }

  // Dataset
  if (results.dataset_info?.rows) {
    const r = results.dataset_info.rows;
    if (r < 100) insights.push({ tone: 'warn', text: `Only ${r} rows — small dataset; results may be unstable. Collect more data for reliable estimates.` });
    else if (r > 5000) insights.push({ tone: 'good', text: `${r.toLocaleString()} rows provide a strong statistical base.` });
  }

  return insights;
};

const toneStyles = {
  good: { color: '#10b981', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.3)', icon: '✓' },
  warn: { color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.3)', icon: '!' },
  bad: { color: '#ef4444', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.3)', icon: '×' },
  info: { color: '#3b82f6', bg: 'rgba(59,130,246,0.08)', border: 'rgba(59,130,246,0.3)', icon: 'i' },
};

const AIInsights = ({ results }) => {
  const insights = buildInsights(results);
  if (!insights.length) return null;

  return (
    <div className="bg-[var(--bg-secondary)] p-6 rounded-3xl border border-[var(--border-primary)] shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-40 h-40 bg-[var(--accent-primary)] opacity-[0.05] rounded-full blur-3xl"></div>
      <div className="flex items-center gap-3 mb-5">
        <div className="w-1 h-6 bg-[var(--accent-primary)] rounded-full"></div>
        <h3 className="text-[11px] font-black uppercase tracking-widest">AI Insights</h3>
        <span className="ml-auto text-[9px] font-black uppercase tracking-widest text-[var(--accent-primary)]">Cortex Auto-Analysis</span>
      </div>
      <div className="space-y-3 relative">
        {insights.map((ins, i) => {
          const t = toneStyles[ins.tone] || toneStyles.info;
          return (
            <div
              key={i}
              className="flex items-start gap-3 p-3 rounded-xl border transition-all hover:scale-[1.01]"
              style={{ background: t.bg, borderColor: t.border }}
            >
              <div className="w-6 h-6 rounded-full flex items-center justify-center font-black text-[11px] shrink-0" style={{ background: t.color, color: '#0b0b1a' }}>
                {t.icon}
              </div>
              <p className="text-[12px] text-[var(--text-primary)] leading-relaxed font-medium">{ins.text}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AIInsights;
