import React, { useMemo, useState } from 'react';

const PredictionScatter = ({ predictions, labels }) => {
  const [hover, setHover] = useState(null);
  const actual = predictions?.actual || [];
  const predicted = predictions?.predicted || [];
  const n = Math.min(actual.length, predicted.length);

  const classOrder = useMemo(() => {
    if (Array.isArray(labels) && labels.length) return labels.map(String);
    return Array.from(new Set([...actual, ...predicted].map(String))).sort();
  }, [labels, actual, predicted]);

  const idx = useMemo(() => {
    const m = new Map();
    classOrder.forEach((l, i) => m.set(String(l), i));
    return m;
  }, [classOrder]);

  const points = useMemo(() => {
    const arr = [];
    for (let i = 0; i < n; i++) {
      const a = String(actual[i]);
      const p = String(predicted[i]);
      arr.push({ i, a, p, ax: idx.get(a), py: idx.get(p), ok: a === p });
    }
    return arr;
  }, [actual, predicted, idx, n]);

  const counts = useMemo(() => {
    let ok = 0;
    points.forEach((pt) => { if (pt.ok) ok += 1; });
    return { ok, total: points.length, err: points.length - ok };
  }, [points]);

  if (n === 0 || classOrder.length === 0) return null;

  const W = 360;
  const H = 240;
  const padL = 36;
  const padB = 28;
  const padT = 12;
  const padR = 12;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const k = classOrder.length;
  const xStep = plotW / Math.max(1, k - 1 || 1);
  const yStep = plotH / Math.max(1, k - 1 || 1);

  const xOf = (i) => padL + (k <= 1 ? plotW / 2 : i * xStep);
  const yOf = (i) => padT + (k <= 1 ? plotH / 2 : (k - 1 - i) * yStep);

  const jitter = (seed) => ((Math.sin(seed * 9301 + 49297) * 233280) % 1) * 12 - 6;

  return (
    <div className="relative bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-3xl shadow-2xl overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          background:
            'radial-gradient(circle at 100% 0%, rgba(16,185,129,0.10), transparent 40%), radial-gradient(circle at 0% 100%, rgba(244,63,94,0.08), transparent 40%)',
        }}
      />
      <div className="relative p-6 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent-primary)]">
              Prediction Scatter
            </h3>
            <p className="text-[10px] text-[var(--text-secondary)] mt-1 font-mono">
              {counts.total} samples • {counts.ok} correct • {counts.err} errors
            </p>
          </div>
          <div className="flex items-center gap-3 text-[9px] font-black uppercase tracking-widest">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.7)]"></span>
              Correct
            </span>
            <span className="flex items-center gap-1.5 text-rose-400">
              <span className="w-2 h-2 rounded-full bg-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.7)]"></span>
              Wrong
            </span>
          </div>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <svg width={W} height={H} className="block">
            {classOrder.map((_, i) => (
              <line
                key={`gx-${i}`}
                x1={xOf(i)} x2={xOf(i)}
                y1={padT} y2={padT + plotH}
                stroke="rgba(255,255,255,0.05)" strokeDasharray="2 3"
              />
            ))}
            {classOrder.map((_, i) => (
              <line
                key={`gy-${i}`}
                x1={padL} x2={padL + plotW}
                y1={yOf(i)} y2={yOf(i)}
                stroke="rgba(255,255,255,0.05)" strokeDasharray="2 3"
              />
            ))}

            <line
              x1={xOf(0)} y1={yOf(0)}
              x2={xOf(k - 1)} y2={yOf(k - 1)}
              stroke="rgba(59,130,246,0.4)" strokeDasharray="4 4"
            />

            {classOrder.map((lab, i) => (
              <text
                key={`xl-${i}`}
                x={xOf(i)} y={padT + plotH + 16}
                textAnchor="middle"
                fontSize="9" fontFamily="ui-monospace, monospace"
                fill="rgba(148,163,184,0.8)"
              >
                {lab.length > 6 ? lab.slice(0, 6) + '…' : lab}
              </text>
            ))}
            {classOrder.map((lab, i) => (
              <text
                key={`yl-${i}`}
                x={padL - 6} y={yOf(i) + 3}
                textAnchor="end"
                fontSize="9" fontFamily="ui-monospace, monospace"
                fill="rgba(148,163,184,0.8)"
              >
                {lab.length > 6 ? lab.slice(0, 6) + '…' : lab}
              </text>
            ))}

            <text
              x={padL + plotW / 2} y={H - 4}
              textAnchor="middle"
              fontSize="9" fontFamily="ui-monospace, monospace"
              fill="rgba(148,163,184,0.6)"
              style={{ letterSpacing: '0.2em' }}
            >
              PREDICTED →
            </text>
            <text
              transform={`translate(10, ${padT + plotH / 2}) rotate(-90)`}
              textAnchor="middle"
              fontSize="9" fontFamily="ui-monospace, monospace"
              fill="rgba(148,163,184,0.6)"
              style={{ letterSpacing: '0.2em' }}
            >
              ← ACTUAL
            </text>

            {points.map((pt) => {
              const cx = xOf(pt.py) + jitter(pt.i * 2 + 1);
              const cy = yOf(pt.ax) + jitter(pt.i * 2 + 2);
              const color = pt.ok ? '16,185,129' : '244,63,94';
              return (
                <circle
                  key={pt.i}
                  cx={cx} cy={cy} r={pt.ok ? 3 : 3.5}
                  fill={`rgba(${color},${pt.ok ? 0.55 : 0.75})`}
                  stroke={`rgba(${color},0.9)`}
                  strokeWidth={0.6}
                  style={{ filter: pt.ok ? 'none' : `drop-shadow(0 0 3px rgba(${color},0.7))` }}
                  onMouseEnter={() => setHover(pt)}
                  onMouseLeave={() => setHover(null)}
                />
              );
            })}
          </svg>
        </div>

        <div className="text-[10px] font-mono text-[var(--text-secondary)] pt-2 border-t border-[var(--border-primary)]">
          {hover ? (
            <span>
              #{hover.i} • Actual <span className="text-[var(--text-primary)] font-bold">{hover.a}</span>{' '}
              → Predicted <span className="text-[var(--text-primary)] font-bold">{hover.p}</span>{' '}
              <span className={hover.ok ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                {hover.ok ? '✓' : '✗'}
              </span>
            </span>
          ) : (
            <span>Hover any dot for sample details. Dashed diagonal = perfect predictions.</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default PredictionScatter;
