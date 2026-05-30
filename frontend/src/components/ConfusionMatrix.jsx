import React, { useState, useMemo, useRef, useEffect } from 'react';

const ConfusionMatrix = ({ matrix, labels }) => {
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

  const safeMatrix = Array.isArray(matrix) ? matrix : [];
  const n = safeMatrix.length;
  const safeLabels = useMemo(() => {
    if (Array.isArray(labels) && labels.length === n) return labels.map(String);
    return Array.from({ length: n }, (_, i) => String(i));
  }, [labels, n]);

  const maxVal = useMemo(() => {
    let m = 0;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (safeMatrix[r][c] > m) m = safeMatrix[r][c];
      }
    }
    return m || 1;
  }, [safeMatrix, n]);

  const totals = useMemo(() => {
    let correct = 0;
    let total = 0;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const v = safeMatrix[r][c] || 0;
        total += v;
        if (r === c) correct += v;
      }
    }
    return { correct, total, accuracy: total ? (correct / total) * 100 : 0 };
  }, [safeMatrix, n]);

  if (n === 0) return null;

  // Auto-fit cell size to available width. Reserve space for the row-label column + gaps.
  const gap = 4;
  const labelColPx = 32;
  const maxCellByWidth = wrapWidth
    ? Math.max(20, Math.floor((wrapWidth - labelColPx - gap * (n + 1)) / n))
    : 80;
  // Use the full available width — capped so cells aren't oversized
  const cellW = Math.min(maxCellByWidth, n <= 4 ? 80 : n <= 8 ? 64 : n <= 12 ? 56 : 48);
  // Compress height: rows shorter than wide
  const cellH = Math.max(22, Math.min(48, Math.floor(cellW * 0.55)));
  const fontSize = cellH >= 36 ? 14 : cellH >= 30 ? 12 : cellH >= 24 ? 11 : 10;
  const labelFont = cellH >= 30 ? 10 : 9;

  return (
    <div className="relative bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-3xl shadow-2xl overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          background:
            'radial-gradient(circle at 0% 0%, rgba(59,130,246,0.12), transparent 40%), radial-gradient(circle at 100% 100%, rgba(16,185,129,0.08), transparent 40%)',
        }}
      />

      <div className="relative p-6 sm:p-8 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent-primary)]">
              Confusion Matrix
            </h3>
            <p className="text-[10px] text-[var(--text-secondary)] mt-1 font-mono">
              {n}×{n} • {totals.total} predictions • {totals.accuracy.toFixed(1)}% correct
            </p>
          </div>
          <div className="flex items-center gap-3 text-[9px] font-black uppercase tracking-widest">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2 h-2 rounded-sm bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.7)]"></span>
              Correct
            </span>
            <span className="flex items-center gap-1.5 text-rose-400">
              <span className="w-2 h-2 rounded-sm bg-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.7)]"></span>
              Error
            </span>
          </div>
        </div>

        <div ref={wrapRef} className="overflow-x-auto custom-scrollbar -mx-2 px-2">
          <div className="inline-block min-w-full">
            <div className="text-center text-[10px] font-black uppercase tracking-[0.3em] text-[var(--text-secondary)] mb-3">
              Predicted →
            </div>

            <div className="flex">
              <div
                className="flex items-center justify-center text-[10px] font-black uppercase tracking-[0.3em] text-[var(--text-secondary)] pr-3"
                style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
              >
                ← Actual
              </div>

              <div>
                <div
                  className="grid"
                  style={{
                    gridTemplateColumns: `${cellW * 0.7}px repeat(${n}, ${cellW}px)`,
                    gap: 4,
                  }}
                >
                  <div></div>
                  {safeLabels.map((lab) => (
                    <div
                      key={`top-${lab}`}
                      className="text-center font-mono font-bold text-[var(--text-secondary)] truncate"
                      style={{ fontSize: labelFont, height: cellH * 0.6, lineHeight: `${cellH * 0.6}px` }}
                      title={lab}
                    >
                      {lab}
                    </div>
                  ))}

                  {safeMatrix.map((row, r) => (
                    <React.Fragment key={`row-${r}`}>
                      <div
                        className="text-right pr-2 font-mono font-bold text-[var(--text-secondary)] truncate"
                        style={{ fontSize: labelFont, height: cellH, lineHeight: `${cellH}px` }}
                        title={safeLabels[r]}
                      >
                        {safeLabels[r]}
                      </div>

                      {row.map((val, c) => {
                        const isDiag = r === c;
                        const intensity = Math.min(1, (val || 0) / maxVal);
                        const baseAlpha = isDiag ? 0.22 + intensity * 0.65 : 0.12 + intensity * 0.6;
                        const color = isDiag ? '16, 185, 129' : '244, 63, 94';
                        const isHover = hover && hover.r === r && hover.c === c;
                        const strongText = intensity > 0.45;
                        const textColor = strongText
                          ? '#ffffff'
                          : (isDiag ? '#047857' : '#b91c1c');

                        return (
                          <div
                            key={`cell-${r}-${c}`}
                            onMouseEnter={() => setHover({ r, c, val })}
                            onMouseLeave={() => setHover(null)}
                            className="relative rounded-md flex items-center justify-center font-mono font-black cursor-default transition-transform duration-200 hover:scale-110 hover:z-10"
                            style={{
                              width: cellW,
                              height: cellH,
                              backgroundColor: `rgba(${color}, ${baseAlpha})`,
                              border: `1px solid rgba(${color}, ${isDiag ? 0.6 : 0.4})`,
                              boxShadow: isHover
                                ? `0 0 18px rgba(${color}, 0.8), inset 0 0 12px rgba(${color}, 0.3)`
                                : intensity > 0.4
                                  ? `0 0 8px rgba(${color}, ${0.25 + intensity * 0.3})`
                                  : 'none',
                              fontSize,
                              color: textColor,
                              textShadow: strongText ? '0 1px 2px rgba(0,0,0,0.35)' : 'none',
                            }}
                          >
                            {val}
                          </div>
                        );
                      })}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--border-primary)]">
          <div className="text-[10px] font-mono text-[var(--text-secondary)]">
            {hover ? (
              <span>
                Actual <span className="text-[var(--text-primary)] font-bold">{safeLabels[hover.r]}</span> → Predicted{' '}
                <span className="text-[var(--text-primary)] font-bold">{safeLabels[hover.c]}</span> ={' '}
                <span className={hover.r === hover.c ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                  {hover.val}
                </span>
              </span>
            ) : (
              <span>Hover any cell for details.</span>
            )}
          </div>
          <div className="text-[10px] font-black uppercase tracking-widest text-[var(--accent-primary)]">
            Accuracy {totals.accuracy.toFixed(2)}%
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfusionMatrix;
