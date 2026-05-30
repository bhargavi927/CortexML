import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  LineChart, Line, ScatterChart, Scatter, ZAxis
} from 'recharts';
import ConfusionMatrix from './components/ConfusionMatrix';
import PredictionScatter from './components/PredictionScatter';
import PredictedVsActual from './components/PredictedVsActual';
import ResidualPlot from './components/ResidualPlot';
import FeatureImportance from './components/FeatureImportance';
import CorrelationHeatmap from './components/CorrelationHeatmap';
import AIInsights from './components/AIInsights';
import ErrorHistogram from './components/ErrorHistogram';
import TrainTestCards from './components/TrainTestCards';
import PredictionTable from './components/PredictionTable';
import RegressionEquation from './components/RegressionEquation';
import PremiumLoader from './components/PremiumLoader';
import uploadSvg from './assets/Upload.svg';
import brainSvg from './assets/brain.svg';
import graphSvg from './assets/graph.svg';
import sunSvg from './assets/sun.svg';
import moonSvg from './assets/moon.svg';

const API_BASE = 'http://localhost:5000';
const API_TIMEOUT_MS = 2500;
const MIN_SPLIT_PERCENT = 5;
const MAX_SPLIT_PERCENT = 95;

const normalizeColumnName = (value) =>
  String(value ?? '').trim().replace(/^\uFEFF/, '').replace(/^["']+|["']+$/g, '');

const parseCsvLine = (line = '') => {
  const values = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const next = line[i + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      values.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  values.push(current);
  return values.map(normalizeColumnName);
};

const isNumericPreviewValue = (value) => {
  const normalized = String(value ?? '').trim().replace(/[$,%]/g, '');
  return normalized !== '' && Number.isFinite(Number(normalized));
};

const buildLocalColumnInfo = (csvText) => {
  const lines = String(csvText || '')
    .split(/\r?\n/)
    .filter((line) => line.trim() !== '');
  const headers = parseCsvLine(lines[0] || '').filter(Boolean);
  const previewRows = lines.slice(1, 501).map(parseCsvLine);
  const rowCount = Math.max(lines.length - 1, 0);

  return {
    rows: rowCount,
    columns: headers.map((name, index) => {
      const values = previewRows
        .map((row) => row[index])
        .filter((value) => String(value ?? '').trim() !== '');
      const unique = new Set(values.map((value) => String(value))).size;
      const missing = Math.max(rowCount - values.length, 0);
      const isNumeric = values.length > 0 && values.every(isNumericPreviewValue);
      const suggested = isNumeric && unique >= 20
        ? 'regression'
        : unique <= 1
          ? 'constant'
          : !isNumeric && unique > Math.min(100, Math.max(rowCount, 1) * 0.5)
            ? 'identifier'
            : unique === 2 || unique < 20
              ? 'classification'
              : 'feature';

      return {
        name,
        dtype: isNumeric ? 'number' : 'object',
        unique,
        missing,
        suggested,
        role: 'Local CSV preview',
        sample: values.slice(0, 3),
      };
    }),
  };
};

const getLocalDetectedType = (columns, targetName) => {
  const info = columns?.find((column) => column.name === targetName);
  if (!info) return null;

  return {
    problem_type: info.suggested === 'regression' ? 'regression' : 'classification',
    target: targetName,
    unique_values: info.unique,
    dtype: info.dtype,
  };
};

const clampSplitPercent = (value) => {
  const numeric = Math.round(Number(value));
  if (!Number.isFinite(numeric)) return MIN_SPLIT_PERCENT;
  return Math.min(MAX_SPLIT_PERCENT, Math.max(MIN_SPLIT_PERCENT, numeric));
};

const App = () => {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [file, setFile] = useState(null);
  const [headers, setHeaders] = useState([]);
  const [target, setTarget] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [logs, setLogs] = useState([]);
  const [graphType, setGraphType] = useState('bar');
  const [detectedType, setDetectedType] = useState(null);
  const [detecting, setDetecting] = useState(false);
  const [columnInfo, setColumnInfo] = useState(null);
  const [apiStatus, setApiStatus] = useState('checking');
  const [trainPercent, setTrainPercent] = useState(70);
  const [testPercent, setTestPercent] = useState(30);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    let cancelled = false;

    const checkApiStatus = async () => {
      try {
        await axios.get(`${API_BASE}/`, { timeout: API_TIMEOUT_MS });
        if (!cancelled) setApiStatus('online');
      } catch {
        if (!cancelled) setApiStatus('offline');
      }
    };

    checkApiStatus();
    const interval = window.setInterval(checkApiStatus, 15000);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, []);

  const addLog = (msg) => {
    setLogs(prev => [...prev, msg]);
  };

  const updateTrainPercent = (value) => {
    const nextTrain = clampSplitPercent(value);
    setTrainPercent(nextTrain);
    setTestPercent(100 - nextTrain);
  };

  const updateTestPercent = (value) => {
    const nextTest = clampSplitPercent(value);
    setTestPercent(nextTest);
    setTrainPercent(100 - nextTest);
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setLogs(prev => [...prev, `[INFO] Parsing binary stream: ${selectedFile.name}`]);
    setDetectedType(null);
    setResults(null);
    setColumnInfo(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result || '';
      const localInfo = buildLocalColumnInfo(text);
      const cols = localInfo.columns.map((column) => column.name);
      setHeaders(cols);
      setColumnInfo(localInfo);
      if (cols.length > 0) {
        setTarget((current) => cols.includes(current) ? current : cols[cols.length - 1]);
      }
    };
    reader.readAsText(selectedFile);

    (async () => {
      try {
        const fd = new FormData();
        fd.append('file', selectedFile);
        const res = await axios.post(`${API_BASE}/columns`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setApiStatus('online');
        setColumnInfo(res.data);
        addLog(`[ANALYZE] ${res.data.columns.length} columns classified across ${res.data.rows} rows.`);
      } catch {
        setApiStatus('offline');
        addLog(`[WARN] Backend column analysis unavailable; using local CSV preview.`);
      }
    })();
  };

  useEffect(() => {
    if (!file || !target) {
      setDetectedType(null);
      return;
    }
    const localDetected = getLocalDetectedType(columnInfo?.columns, target);

    if (apiStatus === 'offline') {
      setDetectedType(localDetected);
      setDetecting(false);
      return;
    }

    const controller = new AbortController();
    const run = async () => {
      try {
        setDetecting(true);
        const fd = new FormData();
        fd.append('file', file);
        fd.append('target', target);
        const res = await axios.post(`${API_BASE}/detect`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
          signal: controller.signal,
        });
        setApiStatus('online');
        setDetectedType(res.data);
        addLog(`[DETECT] Target '${res.data.target}' → ${String(res.data.problem_type).toUpperCase()} (unique=${res.data.unique_values}, dtype=${res.data.dtype})`);
      } catch (err) {
        if (!axios.isCancel(err)) {
          if (err.message === 'Network Error') setApiStatus('offline');
          setDetectedType(localDetected);
          if (localDetected) {
            addLog(`[WARN] Backend detection unavailable; using local preview for '${target}'.`);
          }
        }
      } finally {
        setDetecting(false);
      }
    };
    run();
    return () => controller.abort();
  }, [file, target, columnInfo, apiStatus]);

  const handleTrain = async () => {
    if (!file || !target) {
      alert("Input Vector and Target required for execution.");
      return;
    }

    if (apiStatus === 'offline') {
      addLog(`[ERROR] Backend API offline. Start Flask with: python backend/app.py`);
      return;
    }

    const splitIsValid = trainPercent >= MIN_SPLIT_PERCENT
      && testPercent >= MIN_SPLIT_PERCENT
      && trainPercent <= MAX_SPLIT_PERCENT
      && testPercent <= MAX_SPLIT_PERCENT
      && trainPercent + testPercent === 100;

    if (!splitIsValid) {
      addLog(`[ERROR] Split config invalid. Training and testing must total 100%.`);
      return;
    }

    setLoading(true);
    setResults(null);
    setLogs([
      `[INIT] Booting AutoML Engine v5.0...`,
      `[LOAD] Syncing with dataset: ${file.name}`,
      `[SPLIT] Training ${trainPercent}% / Testing ${testPercent}% with isolated evaluation rows`,
    ]);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("target", target);
    formData.append("train_percentage", String(trainPercent));
    formData.append("test_percentage", String(testPercent));

    try {
      const response = await axios.post(`${API_BASE}/train`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setResults(response.data);
      setApiStatus('online');
      if (response.data.logs) setLogs(response.data.logs);

      if (response.data.error) {
        addLog(`[ERROR] Machine Logic Failure: ${response.data.error}`);
      } else {
        addLog(`[SUCCESS] Intelligence generation complete.`);
      }
      console.log("Transmission Complete:", response.data);
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message;
      if (err.message === 'Network Error') setApiStatus('offline');
      addLog(`[ERROR] Runtime anomaly: ${errorMsg}`);
      console.error("Critical error:", err);
    } finally {
      setLoading(false);
    }
  };

  const renderGraph = () => {
    const data = results?.leaderboard || [];
    const commonProps = {
      data: data,
      margin: { top: 10, right: 30, left: 0, bottom: 0 }
    };

    switch (graphType) {
      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" vertical={false} />
            <XAxis dataKey="model" hide />
            <YAxis stroke="var(--text-secondary)" fontSize={10} fontWeight="bold" tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ backgroundColor: '#0b0b1a', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', color: '#ffffff' }} itemStyle={{ color: '#ffffff' }} labelStyle={{ color: '#94a3b8' }} />
            <Line type="monotone" dataKey="score" stroke="var(--accent-primary)" strokeWidth={4} dot={{ r: 6, fill: 'var(--accent-primary)', strokeWidth: 2, stroke: '#fff' }} />
          </LineChart>
        );
      case 'scatter':
        return (
          <ScatterChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" vertical={false} />
            <XAxis dataKey="rank" stroke="var(--text-secondary)" fontSize={10} fontWeight="bold" name="Rank" />
            <YAxis dataKey="score" stroke="var(--text-secondary)" fontSize={10} fontWeight="bold" name="Score" />
            <ZAxis dataKey="model" name="Model" />
            <Tooltip
              cursor={{ strokeDasharray: '3 3' }}
              contentStyle={{ backgroundColor: '#0b0b1a', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', color: '#ffffff' }}
              content={({ active, payload }) => {
                if (!active || !payload || !payload.length) return null;
                const p = payload[0].payload || {};
                return (
                  <div style={{ backgroundColor: '#0b0b1a', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 12, padding: '8px 12px', fontSize: 11, color: '#ffffff' }}>
                    <div style={{ fontWeight: 800, color: '#3b82f6', marginBottom: 4 }}>{p.model}</div>
                    <div style={{ color: '#94a3b8' }}>Rank <span style={{ color: '#fff', fontWeight: 700 }}>#{p.rank}</span></div>
                    <div style={{ color: '#94a3b8' }}>Score <span style={{ color: '#fff', fontWeight: 700 }}>{(p.score || 0).toFixed(4)}</span></div>
                  </div>
                );
              }}
            />
            <Scatter name="Models" data={data} fill="var(--accent-primary)">
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.rank === 1 ? 'var(--accent-primary)' : 'rgba(59, 130, 246, 0.4)'} />
              ))}
            </Scatter>
          </ScatterChart>
        );
      default: // Bar
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" vertical={false} />
            <XAxis dataKey="model" stroke="var(--text-secondary)" fontSize={10} fontWeight="bold" tickLine={false} axisLine={false} />
            <YAxis stroke="var(--text-secondary)" fontSize={10} fontWeight="bold" tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ backgroundColor: '#0b0b1a', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', color: '#ffffff' }} itemStyle={{ color: '#ffffff' }} labelStyle={{ color: '#94a3b8' }} />
            <Bar dataKey="score" radius={[8, 8, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.rank === 1 ? 'var(--accent-primary)' : 'rgba(59, 130, 246, 0.3)'} />
              ))}
            </Bar>
          </BarChart>
        );
    }
  };

  const getMetricCards = () => {
    if (!results) return [];
    const best = results.best_model || {};
    if (results.problem_type === 'classification') {
      return [
        { label: "Accuracy", value: best.accuracy || 0, color: "var(--accent-primary)" },
        { label: "Precision", value: best.precision || 0, color: "#3B82F6" },
        { label: "Recall", value: best.recall || 0, color: "#10B981" },
        { label: "F1 Score", value: best.f1_score || 0, color: "#F59E0B" }
      ];
    } else {
      return [
        { label: "R² Score", value: best.r2_score || 0, color: "var(--accent-primary)" },
        { label: "MAE", value: best.mae || 0, color: "#3B82F6" },
        { label: "MSE", value: best.mse || 0, color: "#10B981" },
        { label: "RMSE", value: best.rmse || 0, color: "#F59E0B" }
      ];
    }
  };

  const apiStatusMeta = apiStatus === 'online'
    ? { label: 'Operational', dot: 'bg-green-500', text: 'text-[var(--text-secondary)]' }
    : apiStatus === 'offline'
      ? { label: 'Backend Offline', dot: 'bg-red-500', text: 'text-red-500' }
      : { label: 'Checking API', dot: 'bg-amber-400', text: 'text-amber-500' };

  const estimatedRows = Number(columnInfo?.rows || 0);
  const estimatedTrainRows = estimatedRows ? Math.round((estimatedRows * trainPercent) / 100) : 0;
  const estimatedTestRows = estimatedRows ? Math.max(estimatedRows - estimatedTrainRows, 0) : 0;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] p-8 transition-colors duration-500">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-[var(--border-primary)] pb-6">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-3xl font-black tracking-tighter uppercase italic">
                Cortex<span className="text-[var(--accent-primary)]">ML</span>
              </h1>
              <p className="text-[var(--text-secondary)] text-sm font-medium tracking-wide mt-1">
                {results ? (
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[var(--accent-primary)] animate-pulse"></span>
                    Intelligence Mode: <span className="text-[var(--text-primary)] font-black uppercase tracking-widest text-[10px] bg-[var(--accent-primary)]/10 px-2 py-0.5 rounded-full border border-[var(--accent-primary)]/20">{results.problem_type}</span>
                  </span>
                ) : "Automated Machine Learning and Model Intelligence Platform"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="w-10 h-10 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-primary)] flex items-center justify-center hover:scale-110 transition-all shadow-lg"
              title="Toggle Cortex visibility"
            >
              <img
                src={theme === 'dark' ? sunSvg : moonSvg}
                alt={theme === 'dark' ? 'Light mode' : 'Dark mode'}
                className="w-5 h-5"
              />
            </button>
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full ${apiStatusMeta.dot} animate-pulse`}></div>
              <span className={`text-[10px] font-black uppercase tracking-widest ${apiStatusMeta.text}`}>{apiStatusMeta.label}</span>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Controls */}
          <div className="lg:col-span-4 space-y-8">
            <div className="cortex-panel p-8 rounded-[2rem] border border-[var(--border-primary)] shadow-2xl relative overflow-hidden group">
              {/* Ambient orbs */}
              <div className="pointer-events-none absolute -top-24 -right-20 w-64 h-64 bg-[var(--accent-primary)] opacity-[0.10] rounded-full blur-3xl group-hover:opacity-[0.22] transition-opacity duration-700"></div>
              <div className="pointer-events-none absolute -bottom-24 -left-16 w-56 h-56 bg-cyan-400 opacity-[0.06] rounded-full blur-3xl group-hover:opacity-[0.14] transition-opacity duration-700"></div>
              <div className="pointer-events-none absolute inset-0 cortex-neural-grid opacity-[0.05] rounded-[2rem]"></div>
              {/* Floating particles */}
              <span className="cortex-particle" style={{ top: '15%', left: '8%', ['--px']: '20px', ['--py']: '-30px', animationDelay: '0s' }}></span>
              <span className="cortex-particle" style={{ top: '60%', left: '88%', ['--px']: '-25px', ['--py']: '-40px', animationDelay: '1.7s' }}></span>

              <div className="relative flex items-center gap-3 mb-8">
                <div className="relative w-1.5 h-10 bg-[var(--accent-primary)] rounded-full shadow-[0_0_12px_var(--accent-primary)]"></div>
                <h2 className="text-xl font-black uppercase tracking-tighter cortex-title-gradient">Dataset HUB</h2>
                <span className="ml-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[var(--accent-primary)]/25 bg-[var(--accent-primary)]/5">
                  <span className="cortex-status-dot"></span>
                  <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[var(--accent-primary)]">Live</span>
                </span>
              </div>

              <div className="relative space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)]">Dataset Input Source</label>
                  <label className="cortex-input flex items-center justify-between w-full rounded-xl px-5 py-4 cursor-pointer group/file">
                    <input type="file" accept=".csv" className="hidden" onChange={handleFileChange} />
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[var(--accent-primary)]/15 border border-[var(--accent-primary)]/30 text-[var(--accent-primary)] flex items-center justify-center shrink-0">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                          <polyline points="17 8 12 3 7 8" />
                          <line x1="12" y1="3" x2="12" y2="15" />
                        </svg>
                      </div>
                      <span className={`text-[12px] font-bold truncate ${file ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}>
                        {file ? file.name : "Select Data Stream"}
                      </span>
                    </div>
                    <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[var(--accent-primary)] opacity-70 group-hover/file:opacity-100 transition-opacity">CSV</span>
                  </label>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)]">Target Vector Path</label>
                    {detectedType && (
                      <span
                        className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border ${
                          detectedType.problem_type === 'classification'
                            ? 'text-emerald-400 border-emerald-400/40 bg-emerald-400/10'
                            : 'text-amber-400 border-amber-400/40 bg-amber-400/10'
                        }`}
                      >
                        {detecting ? 'Detecting…' : detectedType.problem_type}
                      </span>
                    )}
                  </div>
                  <div className="cortex-input rounded-xl relative">
                    <select
                      className="w-full bg-transparent rounded-xl px-5 py-4 pr-10 text-sm font-bold focus:outline-none appearance-none cursor-pointer text-[var(--text-primary)]"
                      value={target}
                      disabled={headers.length === 0}
                      onChange={(e) => setTarget(e.target.value)}
                    >
                      {headers.length === 0 ? (
                        <option value="">Awaiting Vector Sync...</option>
                      ) : (
                        headers.map(h => {
                          const info = columnInfo?.columns?.find(c => c.name === h);
                          const suffix = info
                            ? info.suggested === 'classification'
                              ? ` — classification (${info.unique} classes)`
                              : info.suggested === 'regression'
                                ? ' — regression'
                                : info.suggested === 'identifier'
                                  ? ' — id-like (skip)'
                                  : info.suggested === 'constant'
                                    ? ' — constant (skip)'
                                    : ' — feature'
                            : '';
                          return (
                            <option key={h} value={h} className="bg-[var(--bg-secondary)] text-[var(--text-primary)]">{h}{suffix}</option>
                          );
                        })
                      )}
                    </select>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                         className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 text-[var(--accent-primary)] pointer-events-none">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </div>
                  {headers.length > 0 && (
                    <div className="mt-2 max-h-24 overflow-y-auto custom-scrollbar flex flex-wrap gap-2 pr-1">
                      {headers.map((header) => (
                        <button
                          key={header}
                          type="button"
                          onClick={() => setTarget(header)}
                          className={`px-2.5 py-1 rounded-lg border text-[9px] font-black uppercase tracking-wider transition-colors ${
                            target === header
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]'
                              : 'border-[var(--border-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-primary)]/40'
                          }`}
                        >
                          {header}
                        </button>
                      ))}
                    </div>
                  )}
                  {detectedType && (
                    <div
                      className={`mt-2 px-4 py-3 rounded-xl border backdrop-blur-md text-[11px] font-black uppercase tracking-wider leading-snug ${
                        detectedType.problem_type === 'classification'
                          ? 'text-emerald-400 border-emerald-400/40 bg-emerald-400/5'
                          : 'text-amber-400 border-amber-400/40 bg-amber-400/5'
                      }`}
                    >
                      Will run as {detectedType.problem_type}
                      {detectedType.problem_type === 'classification' && ` • ${detectedType.unique_values} classes`}
                      {` • dtype ${detectedType.dtype}`}
                    </div>
                  )}
                  {columnInfo && (
                    <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed mt-2">
                      Tip: columns with few unique values (&lt; 20) or text dtype run as{' '}
                      <span className="text-emerald-400 font-bold">classification</span>; numeric columns with many unique values run as{' '}
                      <span className="text-amber-400 font-bold">regression</span>.
                    </p>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)]">Train / Test Split</label>
                    <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border border-[var(--accent-primary)]/30 bg-[var(--accent-primary)]/5 text-[var(--accent-primary)]">
                      Isolated
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="cortex-input rounded-xl px-4 py-3 block">
                      <span className="block text-[9px] font-black uppercase tracking-widest text-[var(--text-secondary)] mb-1">Training %</span>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={MIN_SPLIT_PERCENT}
                          max={MAX_SPLIT_PERCENT}
                          step="5"
                          value={trainPercent}
                          onChange={(e) => updateTrainPercent(e.target.value)}
                          className="w-full bg-transparent text-lg font-mono font-black text-[var(--text-primary)] focus:outline-none"
                        />
                        <span className="text-[10px] font-black text-[var(--accent-primary)]">%</span>
                      </div>
                    </label>
                    <label className="cortex-input rounded-xl px-4 py-3 block">
                      <span className="block text-[9px] font-black uppercase tracking-widest text-[var(--text-secondary)] mb-1">Testing %</span>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={MIN_SPLIT_PERCENT}
                          max={MAX_SPLIT_PERCENT}
                          step="5"
                          value={testPercent}
                          onChange={(e) => updateTestPercent(e.target.value)}
                          className="w-full bg-transparent text-lg font-mono font-black text-[var(--text-primary)] focus:outline-none"
                        />
                        <span className="text-[10px] font-black text-[var(--accent-primary)]">%</span>
                      </div>
                    </label>
                  </div>
                  <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)]/30 px-4 py-3 text-[11px] font-bold text-[var(--text-secondary)] leading-relaxed">
                    Train rows fit the models; test rows stay held out for final metrics.
                    {estimatedRows > 0 && (
                      <span className="block mt-1 text-[var(--accent-primary)]">
                        Estimated sample lock: {estimatedTrainRows} train / {estimatedTestRows} test rows.
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={handleTrain}
                  disabled={loading || apiStatus === 'offline'}
                  className="cortex-cta w-full text-white font-black py-5 rounded-2xl uppercase tracking-tighter text-sm italic disabled:opacity-50 disabled:cursor-not-allowed relative"
                >
                  <span className="relative z-10 flex items-center justify-center gap-2 drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]">
                    {apiStatus === 'offline' ? (
                      <>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                          <circle cx="12" cy="12" r="10" />
                          <line x1="12" y1="8" x2="12" y2="12" />
                          <line x1="12" y1="16" x2="12.01" y2="16" />
                        </svg>
                        BACKEND OFFLINE
                      </>
                    ) : loading ? (
                      <>
                        <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <path d="M21 12a9 9 0 1 1-6.219-8.56" strokeLinecap="round" />
                        </svg>
                        SEARCHING CORTEX SPACE...
                      </>
                    ) : (
                      <>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                          <polygon points="5 3 19 12 5 21 5 3" />
                        </svg>
                        EXECUTE PIPELINE
                      </>
                    )}
                  </span>
                </button>
                {apiStatus === 'offline' && (
                  <div className="rounded-xl border border-red-500/30 bg-red-500/5 px-4 py-3 text-[11px] font-bold leading-relaxed text-red-500">
                    Flask backend is not reachable at {API_BASE}. Start it from the project root with `python backend/app.py`, then retry the pipeline.
                  </div>
                )}
              </div>
            </div>

            <div className="cortex-panel rounded-3xl border border-[var(--border-primary)] shadow-2xl overflow-hidden h-64 flex flex-col relative group">
              <div className="pointer-events-none absolute -top-20 -right-12 w-48 h-48 bg-[var(--accent-primary)] opacity-[0.08] rounded-full blur-3xl group-hover:opacity-[0.18] transition-opacity duration-700"></div>
              <div className="cortex-scan"></div>

              <div className="relative px-5 py-3 border-b border-[var(--border-primary)] flex items-center gap-2 bg-white/[0.02] backdrop-blur-md">
                <div className="w-2.5 h-2.5 rounded-full bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.7)]"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.7)]"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.7)]"></div>
                <span className="text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)] ml-3">Cortex IDE Logs</span>
                <span className="ml-auto inline-flex items-center gap-1.5">
                  <span className="cortex-status-dot"></span>
                  <span className="text-[9px] font-mono font-bold uppercase tracking-[0.2em] text-[var(--accent-primary)]">
                    {logs.length > 0 ? 'streaming' : 'idle'}
                  </span>
                </span>
              </div>
              <div className="relative p-5 font-mono text-[11px] leading-relaxed text-[var(--text-secondary)] overflow-y-auto custom-scrollbar flex-1 whitespace-pre-wrap">
                {logs.length > 0 ? (
                  <>
                    {logs.map((log, i) => (
                      <div key={i} className="mb-1 flex">
                        <span className="text-[var(--accent-primary)]/60 mr-2 select-none">»</span>
                        <span className="flex-1">{log}</span>
                      </div>
                    ))}
                    <div className="flex items-center">
                      <span className="text-[var(--accent-primary)]/60 mr-2 select-none">»</span>
                      <span className="cortex-cursor"></span>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center">
                    <span className="text-[var(--accent-primary)]/60 mr-2 select-none">»</span>
                    <span>[SYSTEM] Cortex Engine Idle. Ready for dataset sync.</span>
                    <span className="cortex-cursor"></span>
                  </div>
                )}
              </div>
            </div>

            {/* Prediction Scatter below IDE Logs (classification only) */}
            {results && results.problem_type === 'classification' && results.best_model?.predictions && (
              <PredictionScatter
                predictions={results.best_model.predictions}
                labels={results.best_model.class_labels}
              />
            )}
          </div>

          {/* Right Column: Analytics */}
          <div className="lg:col-span-8 space-y-8">
            {loading ? (
              <div className="min-h-[600px] bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-[3rem] p-10 flex flex-col items-center justify-center gap-8">
                <div className="relative w-32 h-32">
                  <div className="absolute inset-0 rounded-full border-4 border-[var(--border-primary)]"></div>
                  <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[var(--accent-primary)] animate-spin"></div>
                  <div className="absolute inset-3 rounded-full border-4 border-transparent border-b-[var(--accent-primary)]/40 animate-[spin_2.5s_linear_infinite_reverse]"></div>
                </div>
                <div className="text-center space-y-3">
                  <h3 className="text-2xl font-black uppercase italic tracking-tighter text-[var(--text-primary)]">
                    Training Cortex Models…
                  </h3>
                  <p className="text-[var(--text-secondary)] text-sm max-w-md">
                    Fitting {detectedType?.problem_type === 'regression' ? 'regression' : 'classification'} models on <span className="text-[var(--accent-primary)] font-bold">{target}</span> with a <span className="text-[var(--accent-primary)] font-bold">{trainPercent}/{testPercent}</span> train/test split. Live progress in the Cortex IDE Logs.
                  </p>
                </div>
                <div className="w-full max-w-2xl">
                  <PremiumLoader />
                </div>
              </div>
            ) : results?.error ? (
              <div className="bg-red-500/10 border-2 border-red-500/50 p-12 rounded-[3rem] text-center space-y-4 animate-in fade-in zoom-in-95 duration-500">
                <div className="text-5xl">⚠️</div>
                <h3 className="text-2xl font-black uppercase tracking-tighter text-red-500">Insufficient Data Signal</h3>
                <p className="text-red-400 font-medium max-w-md mx-auto italic">
                  The uploaded dataset contains inconsistent vectors or insufficient related features for the target path.
                  Please check for null values or low-cardinality predictors.
                </p>
                <div className="text-[11px] font-mono text-red-500/60 bg-red-500/5 p-4 rounded-xl border border-red-500/20">
                  ErrorCode: {results.error}
                </div>
              </div>
            ) : results ? (
              <div className="space-y-8 animate-in fade-in zoom-in-95 duration-700">
                {/* Metric Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {getMetricCards().map((m, i) => (
                    <div key={i} className="bg-[var(--bg-secondary)] p-6 rounded-3xl border border-[var(--border-primary)] flex flex-col items-center justify-center text-center gap-1 shadow-xl">
                      <span className="text-[9px] font-black uppercase tracking-widest text-[var(--text-secondary)]">{m.label}</span>
                      <h3 className="text-3xl font-mono font-black tracking-tighter" style={{ color: m.color }}>{(m.value || 0).toFixed(4)}</h3>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Trends & Comparisons — full width on right column */}
                  <div className="lg:col-span-12 space-y-8">
                    <div className="bg-[var(--bg-secondary)] p-8 rounded-3xl border border-[var(--border-primary)] shadow-2xl min-h-[450px] flex flex-col">
                      <div className="flex items-center justify-between mb-8">
                        <div>
                          <h3 className="text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)] mb-1">Reliability Vector Comparison</h3>
                          <p className="text-[10px] text-[var(--accent-primary)] font-bold italic uppercase tracking-wider">{results.best_model?.name || "Cortex Best"}</p>
                        </div>
                        <select
                          className="bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-lg px-4 py-2 text-[10px] font-black uppercase tracking-widest focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)] transition-all cursor-pointer"
                          value={graphType}
                          onChange={(e) => setGraphType(e.target.value)}
                        >
                          <option value="bar">Bar Chart</option>
                          <option value="line">Line Plot</option>
                          <option value="scatter">Scatter Plot</option>
                        </select>
                      </div>
                      <div className="flex-1" style={{ minHeight: 360 }}>
                        <ResponsiveContainer width="100%" height={360}>
                          {renderGraph()}
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Confusion Matrix — full width below the chart (classification only) */}
                    {results.problem_type === 'classification' && results.best_model?.confusion_matrix && (
                      <ConfusionMatrix
                        matrix={results.best_model.confusion_matrix}
                        labels={results.best_model.class_labels}
                      />
                    )}
                  </div>
                </div>

                {/* Leaderboard */}
                <div className="bg-[var(--bg-secondary)] rounded-3xl border border-[var(--border-primary)] shadow-2xl overflow-hidden">
                  <div className="px-8 py-5 border-b border-[var(--border-primary)] bg-white/[0.01]">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)]">Cortex Leaderboard</h3>
                  </div>
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="text-[var(--text-secondary)] uppercase font-black tracking-widest border-b border-[var(--border-primary)] bg-black/10">
                        <th className="px-8 py-4">Sector</th>
                        <th className="px-8 py-4">Model Candidate</th>
                        <th className="px-8 py-4 text-right">Reliability Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-primary)]">
                      {(results.leaderboard || []).map((row) => (
                        <tr key={row.rank} className="group hover:bg-white/[0.02] transition-colors">
                          <td className="px-8 py-5 font-mono font-black text-[var(--text-secondary)]">{row.rank}</td>
                          <td className="px-8 py-5 font-black tracking-tight">{row.model}</td>
                          <td className="px-8 py-5 text-right font-mono font-black text-[var(--accent-primary)]">{(row.score || 0).toFixed(6)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* === ADVANCED ANALYTICS (additive enhancements) === */}
                <div className="space-y-6 cortex-fade-up">
                  <div className="flex items-center gap-4 pt-4">
                    <div className="w-1.5 h-10 bg-[var(--accent-primary)] rounded-full"></div>
                    <div>
                      <h2 className="text-xl font-black uppercase tracking-tighter">Advanced Analytics</h2>
                      <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)] mt-1">Deep diagnostics · feature signals · model behaviour</p>
                    </div>
                  </div>

                  {/* AI Insights — full width */}
                  <AIInsights results={results} />

                  {/* Train vs Test */}
                  <TrainTestCards best={results.best_model} problemType={results.problem_type} splitInfo={results.split_info} />

                  {/* Regression-only modules */}
                  {results.problem_type === 'regression' && results.best_model?.predictions && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <PredictedVsActual predictions={results.best_model.predictions} />
                      <ResidualPlot predictions={results.best_model.predictions} />
                    </div>
                  )}

                  {/* Regression equation (linear only) */}
                  {results.problem_type === 'regression' && results.best_model?.regression_equation && (
                    <RegressionEquation
                      equation={results.best_model.regression_equation}
                      coefficients={results.best_model.coefficients}
                      intercept={results.best_model.intercept}
                    />
                  )}

                  {/* Classification: Feature Importance + Misclassifications side by side */}
                  {results.problem_type === 'classification' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {results.best_model?.feature_importances?.length > 0 ? (
                        <FeatureImportance items={results.best_model.feature_importances} mode="importance" />
                      ) : results.best_model?.coefficients?.length > 0 ? (
                        <FeatureImportance items={results.best_model.coefficients} mode="coef" />
                      ) : null}
                      {results.best_model?.predictions && (
                        <ErrorHistogram predictions={results.best_model.predictions} problemType={results.problem_type} />
                      )}
                    </div>
                  )}

                  {/* Regression: Linear Coefficients + Residual Distribution side by side */}
                  {results.problem_type === 'regression' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {results.best_model?.feature_importances?.length > 0 ? (
                        <FeatureImportance items={results.best_model.feature_importances} mode="importance" />
                      ) : results.best_model?.coefficients?.length > 0 ? (
                        <FeatureImportance items={results.best_model.coefficients} mode="coef" />
                      ) : null}
                      {results.best_model?.predictions && (
                        <ErrorHistogram predictions={results.best_model.predictions} problemType={results.problem_type} />
                      )}
                    </div>
                  )}

                  {/* Correlation heatmap */}
                  {results.correlations && Object.keys(results.correlations).length > 1 && (
                    <CorrelationHeatmap correlations={results.correlations} />
                  )}

                  {/* Prediction data table */}
                  {results.best_model?.predictions && (
                    <PredictionTable
                      predictions={results.best_model.predictions}
                      problemType={results.problem_type}
                    />
                  )}
                </div>
              </div>
            ) : (
              <div className="min-h-[600px] relative bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-[2.5rem] p-6 md:p-10 overflow-hidden">
                {/* Ambient background orbs */}
                <div className="pointer-events-none absolute -top-32 -left-32 w-[28rem] h-[28rem] rounded-full bg-[var(--accent-primary)] opacity-[0.07] blur-[120px]"></div>
                <div className="pointer-events-none absolute -bottom-40 -right-24 w-[26rem] h-[26rem] rounded-full bg-cyan-400 opacity-[0.06] blur-[120px]"></div>
                <div className="pointer-events-none absolute inset-0 cortex-neural-grid opacity-[0.07]"></div>

                {/* Section header */}
                <div className="relative text-center mb-8 md:mb-10 cortex-fade-up">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--accent-primary)]/30 bg-[var(--accent-primary)]/5 backdrop-blur-sm mb-3">
                    <span className="cortex-status-dot"></span>
                    <span className="text-[9px] font-bold uppercase tracking-[0.28em] text-[var(--accent-primary)]">
                      Workflow Pipeline
                    </span>
                  </div>
                  <h2 className="cortex-title-gradient text-2xl sm:text-3xl md:text-4xl font-black tracking-tight leading-[1.1] mb-2">
                    How CortexML Works
                  </h2>
                  <p className="text-[var(--text-secondary)] text-sm max-w-xl mx-auto leading-relaxed">
                    From raw datasets to intelligent predictions in seconds — a fully orchestrated AutoML pipeline.
                  </p>
                </div>

                {/* Steps grid — 3 cards side by side */}
                <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    {
                      step: '01', t: 'Upload Dataset',
                      d: 'Drop a CSV. CortexML profiles each column, flags missing data, and detects the best target type automatically.',
                      chips: [
                        { label: 'Profiling', cls: 'cortex-chip-blue' },
                        { label: 'Scanning', cls: 'cortex-chip-cyan' },
                        { label: 'CSV', cls: 'cortex-chip-violet' },
                      ],
                      icon: <img src={uploadSvg} alt="Upload" className="cortex-neon-icon w-8 h-8 md:w-9 md:h-9 object-contain" />
                    },
                    {
                      step: '02', t: 'Train Models',
                      d: 'Three algorithms train in parallel with sensible defaults. Watch the live console reveal every signal.',
                      chips: [
                        { label: 'Training', cls: 'cortex-chip-blue' },
                        { label: 'Parallel', cls: 'cortex-chip-cyan' },
                        { label: 'AutoML', cls: 'cortex-chip-violet' },
                      ],
                      icon: <img src={brainSvg} alt="Brain" className="cortex-neon-icon w-8 h-8 md:w-9 md:h-9 object-contain" />
                    },
                    {
                      step: '03', t: 'View Results',
                      d: 'A ranked leaderboard, visualized predictions, and exportable JSON — production-ready in seconds.',
                      chips: [
                        { label: 'Results', cls: 'cortex-chip-blue' },
                        { label: 'Charts', cls: 'cortex-chip-cyan' },
                        { label: 'JSON', cls: 'cortex-chip-violet' },
                      ],
                      icon: <img src={graphSvg} alt="Graph" className="cortex-neon-icon w-8 h-8 md:w-9 md:h-9 object-contain" />
                    },
                  ].map((s, i) => (
                    <div key={i} className="relative">
                      <div
                        className="cortex-step-card group relative bg-gradient-to-br from-[var(--bg-primary)]/80 to-[var(--bg-secondary)]/40 backdrop-blur-xl border border-[var(--border-primary)] rounded-2xl p-5 shadow-xl overflow-hidden h-full flex flex-col"
                        style={{ animationDelay: `${i * 140}ms` }}
                      >
                        {/* Corner ambient glow */}
                        <div className="pointer-events-none absolute -top-20 -right-20 w-44 h-44 bg-[var(--accent-primary)] opacity-[0.04] rounded-full blur-3xl group-hover:opacity-[0.09] transition-opacity duration-700"></div>
                        <div className="pointer-events-none absolute -bottom-20 -left-16 w-40 h-40 bg-cyan-400 opacity-[0.02] rounded-full blur-3xl group-hover:opacity-[0.07] transition-opacity duration-700"></div>

                        {/* Inner neural grid */}
                        <div className="pointer-events-none absolute inset-0 cortex-neural-grid opacity-[0.03] group-hover:opacity-[0.06] transition-opacity duration-700"></div>

                        {/* Floating particles */}
                        <span className="cortex-particle" style={{ top: '20%', left: '10%', ['--px']: '20px', ['--py']: '-30px', animationDelay: '0s' }}></span>
                        <span className="cortex-particle" style={{ top: '70%', left: '85%', ['--px']: '-22px', ['--py']: '-36px', animationDelay: '1.4s' }}></span>

                        {/* Vertical card layout */}
                        <div className="relative flex flex-col gap-2.5 flex-1">
                          {/* Icon */}
                          <div className="w-9 h-9 flex items-center justify-center mb-1">
                            {s.icon}
                          </div>

                          {/* Step label */}
                          <div className="cortex-step-num text-[9px] font-black uppercase">
                            Step {s.step}
                          </div>

                          {/* Title */}
                          <h3 className="text-sm font-black text-[var(--text-primary)] leading-tight tracking-tight">
                            {s.t}
                          </h3>

                          {/* Description */}
                          <p className="text-[var(--text-secondary)] text-[11px] leading-relaxed flex-1">
                            {s.d}
                          </p>

                          {/* Mini status chips */}
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            {s.chips.map((chip, ci) => (
                              <span key={ci} className={`cortex-chip ${chip.cls}`}>
                                <span className="cortex-chip-dot"></span>
                                {chip.label}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto mt-12 pt-8 border-t border-[var(--border-primary)] flex justify-between items-center text-[var(--text-secondary)]">
        <div className="text-[10px] font-black uppercase tracking-widest flex items-center gap-4">
          <span>&copy; 2026 CortexML</span>
          <span className="w-1 h-1 rounded-full bg-[var(--border-primary)]"></span>
          <span>v5.0-STABLE</span>
        </div>
        <div className="text-[10px] font-black uppercase tracking-widest">
          Cortex Model Intelligence Platform
        </div>
      </footer>
    </div>
  );
};

export default App;
