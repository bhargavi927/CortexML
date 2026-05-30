import React, { useState, useRef, useEffect } from 'react';

const colorFor = (v) => {
  // v in [-1, 1] → blue (positive) / red (negative)
  const intensity = Math.min(1, Math.abs(v));
  if (v >= 0) {
    return `rgba(59, 130, 246, ${0.15 + intensity * 0.75})`;
  }
  return `rgba(239, 68, 68, ${0.15 + intensity * 0.75})`;
};

const CorrelationHeatmap = ({ correlations }) => {
  const [hover, setHover] = useState(null);
  const wrapRef = useRef(null);
  const [wrapWidth, setWrapWidth] = useState(0);

  useEffect(() => {
    if (!wrapRef.current) return;
    const ro = new ResizeObserver(entries => {
      for (const e of entries) setWrapWidth(e.contentRect.width);
    });
    ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, []);

  if (!correlations) return null;
  const features = Object.keys(correlations);
  if (!features.length) return null;

  const display = features.slice(0, 20);
  const n = display.length;
  const gap = 2;
  const labelColPx = 110;
  const maxByWidth = wrapWidth
    ? Math.max(16, Math.floor((wrapWidth - labelColPx - gap * (n + 1)) / n))
    : 999;
  const ideal = n <= 8 ? 42 : n <= 14 ? 32 : 24;
  const cellSize = Math.min(ideal, maxByWidth);
  const fontSize = cellSize >= 40 ? 11 : cellSize >= 28 ? 10 : cellSize >= 22 ? 9 : 8;

  return (
    <div className="bg-[var(--bg-secondary)] p-6 rounded-3xl border border-[var(--border-primary)] shadow-2xl">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-1 h-6 bg-[var(--accent-primary)] rounded-full"></div>
        <h3 className="text-[11px] font-black uppercase tracking-widest">Correlation Heatmap</h3>
        <span className="ml-auto text-[9px] font-black uppercase tracking-widest text-[var(--text-secondary)]">{display.length} features</span>
      </div>
      <div ref={wrapRef} className="overflow-hidden">
        <table className="border-separate" style={{ borderSpacing: gap, tableLayout: 'fixed', width: '100%' }}>
          <thead>
            <tr>
              <th style={{ height: 60, width: labelColPx }}></th>
              {display.map(f => (
                <th key={f} className="text-[var(--text-secondary)] font-bold align-bottom" style={{ fontSize, width: cellSize, height: 60, verticalAlign: 'bottom', padding: 0 }} title={f}>
                  <div style={{ display: 'inline-block', transform: 'rotate(-45deg)', transformOrigin: 'left bottom', whiteSpace: 'nowrap', width: 70, overflow: 'hidden', textOverflow: 'ellipsis', marginLeft: cellSize / 2 }}>
                    {f.length > 14 ? f.slice(0, 12) + '…' : f}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {display.map(rowKey => (
              <tr key={rowKey}>
                <td className="text-[var(--text-secondary)] font-bold pr-2 text-right" style={{ fontSize, width: labelColPx, maxWidth: labelColPx, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={rowKey}>{rowKey}</td>
                {display.map(colKey => {
                  const v = Number(correlations[rowKey]?.[colKey] ?? 0);
                  const isHover = hover && hover.r === rowKey && hover.c === colKey;
                  return (
                    <td
                      key={colKey}
                      onMouseEnter={() => setHover({ r: rowKey, c: colKey, v })}
                      onMouseLeave={() => setHover(null)}
                      className="text-center font-mono font-black rounded-md transition-all cursor-pointer"
                      style={{
                        width: cellSize,
                        height: cellSize,
                        fontSize,
                        background: colorFor(v),
                        color: Math.abs(v) > 0.6 ? '#fff' : 'var(--text-primary)',
                        transform: isHover ? 'scale(1.15)' : 'scale(1)',
                        boxShadow: isHover ? '0 0 10px rgba(59,130,246,0.6)' : 'none',
                      }}
                    >
                      {v.toFixed(1)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between mt-4 text-[10px] text-[var(--text-secondary)]">
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded" style={{ background: 'rgba(239,68,68,0.9)' }}></span>
          <span>-1</span>
          <span className="w-4 h-4 rounded bg-[var(--bg-primary)] border border-[var(--border-primary)]"></span>
          <span>0</span>
          <span className="w-4 h-4 rounded" style={{ background: 'rgba(59,130,246,0.9)' }}></span>
          <span>+1</span>
        </div>
        {hover && (
          <div className="font-mono font-bold">
            <span className="text-[var(--accent-primary)]">{hover.r}</span> ↔ <span className="text-[var(--accent-primary)]">{hover.c}</span> = <span className="text-[var(--text-primary)]">{hover.v.toFixed(3)}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default CorrelationHeatmap;
