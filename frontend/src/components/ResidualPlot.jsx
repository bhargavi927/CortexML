import React from 'react';
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';

const ResidualTooltip = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;
  const p = payload[0].payload || {};
  return (
    <div style={{ backgroundColor: '#0b0b1a', border: '1px solid rgba(59,130,246,0.4)', borderRadius: 12, padding: '8px 12px', fontSize: 11, color: '#fff', boxShadow: '0 0 20px rgba(59,130,246,0.3)' }}>
      <div style={{ fontWeight: 800, color: '#3b82f6', marginBottom: 4 }}>Sample #{p.idx + 1}</div>
      <div style={{ color: '#94a3b8' }}>Predicted <span style={{ color: '#fff', fontWeight: 700 }}>{p.predicted.toFixed(4)}</span></div>
      <div style={{ color: '#94a3b8' }}>Residual <span style={{ color: p.residual >= 0 ? '#10b981' : '#ef4444', fontWeight: 700 }}>{p.residual.toFixed(4)}</span></div>
    </div>
  );
};

const ResidualPlot = ({ predictions }) => {
  if (!predictions || !predictions.actual?.length) return null;
  const data = predictions.actual.map((a, i) => {
    const actual = Number(a);
    const predicted = Number(predictions.predicted[i]);
    return { idx: i, predicted, residual: actual - predicted };
  }).filter(d => Number.isFinite(d.predicted) && Number.isFinite(d.residual));

  if (!data.length) return null;

  return (
    <div className="bg-[var(--bg-secondary)] p-6 rounded-3xl border border-[var(--border-primary)] shadow-2xl">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-1 h-6 bg-[var(--accent-primary)] rounded-full"></div>
        <h3 className="text-[11px] font-black uppercase tracking-widest">Residual Plot</h3>
        <span className="ml-auto text-[9px] font-black uppercase tracking-widest text-[var(--text-secondary)]">actual − predicted</span>
      </div>
      <div style={{ width: '100%', height: 280 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" />
            <XAxis type="number" dataKey="predicted" name="Predicted" stroke="var(--text-secondary)" fontSize={10} label={{ value: 'Predicted', position: 'insideBottom', offset: -5, fill: 'var(--text-secondary)', fontSize: 10 }} />
            <YAxis type="number" dataKey="residual" name="Residual" stroke="var(--text-secondary)" fontSize={10} label={{ value: 'Residual', angle: -90, position: 'insideLeft', fill: 'var(--text-secondary)', fontSize: 10 }} />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<ResidualTooltip />} />
            <ReferenceLine y={0} stroke="#10b981" strokeDasharray="6 4" strokeWidth={2} />
            <Scatter data={data} fill="#f59e0b" fillOpacity={0.7} />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
      <p className="text-[10px] text-[var(--text-secondary)] mt-3">Residuals scattered randomly around zero indicate a healthy model. Patterns suggest bias.</p>
    </div>
  );
};

export default ResidualPlot;
