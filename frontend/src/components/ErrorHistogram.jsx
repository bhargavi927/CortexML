import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const HistTooltip = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;
  const p = payload[0].payload || {};
  return (
    <div style={{ backgroundColor: '#0b0b1a', border: '1px solid rgba(59,130,246,0.4)', borderRadius: 12, padding: '8px 12px', fontSize: 11, color: '#fff', boxShadow: '0 0 20px rgba(59,130,246,0.3)' }}>
      <div style={{ fontWeight: 800, color: '#3b82f6', marginBottom: 4 }}>{p.label}</div>
      <div style={{ color: '#94a3b8' }}>Count <span style={{ color: '#fff', fontWeight: 700 }}>{p.count}</span></div>
    </div>
  );
};

const ErrorHistogram = ({ predictions, problemType }) => {
  if (!predictions || !predictions.actual?.length) return null;

  let data = [];
  let title = 'Error Distribution';

  if (problemType === 'regression') {
    const residuals = predictions.actual
      .map((a, i) => Number(a) - Number(predictions.predicted[i]))
      .filter(Number.isFinite);
    if (!residuals.length) return null;
    const min = Math.min(...residuals);
    const max = Math.max(...residuals);
    const bins = 14;
    const step = (max - min) / bins || 1;
    const counts = Array.from({ length: bins }, () => 0);
    residuals.forEach(r => {
      const idx = Math.min(bins - 1, Math.floor((r - min) / step));
      counts[idx]++;
    });
    data = counts.map((c, i) => {
      const center = min + step * (i + 0.5);
      return { label: center.toFixed(2), count: c, value: center };
    });
    title = 'Residual Distribution';
  } else {
    // Per-class misclassification count
    const totals = {};
    const errors = {};
    predictions.actual.forEach((a, i) => {
      totals[a] = (totals[a] || 0) + 1;
      if (String(a) !== String(predictions.predicted[i])) {
        errors[a] = (errors[a] || 0) + 1;
      }
    });
    data = Object.keys(totals).map(k => ({
      label: String(k),
      count: errors[k] || 0,
      total: totals[k],
    }));
    title = 'Misclassifications by Class';
  }

  if (!data.length) return null;

  return (
    <div className="bg-[var(--bg-secondary)] p-6 rounded-3xl border border-[var(--border-primary)] shadow-2xl">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-1 h-6 bg-[var(--accent-primary)] rounded-full"></div>
        <h3 className="text-[11px] font-black uppercase tracking-widest">{title}</h3>
      </div>
      <div className="w-full" style={{ height: 360 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 15, bottom: 40, left: -10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" vertical={false} />
            <XAxis dataKey="label" stroke="var(--text-secondary)" fontSize={9} interval={0} angle={-40} textAnchor="end" height={60} tickMargin={4} />
            <YAxis stroke="var(--text-secondary)" fontSize={10} />
            <Tooltip cursor={{ fill: 'rgba(59,130,246,0.1)' }} content={<HistTooltip />} />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {data.map((d, i) => {
                let color = '#3b82f6';
                if (problemType === 'regression') {
                  color = Math.abs(d.value) < 0.001 ? '#10b981' : Math.abs(d.value) > (data[data.length - 1]?.value || 1) * 0.6 ? '#ef4444' : '#3b82f6';
                } else {
                  color = d.count === 0 ? '#10b981' : d.count > (d.total || 1) * 0.3 ? '#ef4444' : '#f59e0b';
                }
                return <Cell key={i} fill={color} />;
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ErrorHistogram;
