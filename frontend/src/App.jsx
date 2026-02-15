import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  LineChart, Line, ScatterChart, Scatter, ZAxis
} from 'recharts';

const API_BASE = 'http://localhost:5000';

const App = () => {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [file, setFile] = useState(null);
  const [headers, setHeaders] = useState([]);
  const [target, setTarget] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [logs, setLogs] = useState([]);
  const [graphType, setGraphType] = useState('bar');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const addLog = (msg) => {
    setLogs(prev => [...prev, msg]);
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setLogs(prev => [...prev, `[INFO] Parsing binary stream: ${selectedFile.name}`]);

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      const firstLine = text.split('\n')[0];
      const cols = firstLine.split(',').map(c => c.trim().replace(/^["'](.+)["']$/, '$1'));
      setHeaders(cols);
      if (cols.length > 0) setTarget(cols[cols.length - 1]);
    };
    reader.readAsText(selectedFile.slice(0, 5000));
  };

  const handleTrain = async () => {
    if (!file || !target) {
      alert("Input Vector and Target required for execution.");
      return;
    }

    setLoading(true);
    setResults(null);
    setLogs([`[INIT] Booting AutoML Engine v5.0...`, `[LOAD] Syncing with dataset: ${file.name}`]);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("target", target);

    try {
      const response = await axios.post(`${API_BASE}/train`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setResults(response.data);
      if (response.data.logs) setLogs(response.data.logs);

      if (response.data.error) {
        addLog(`[ERROR] Machine Logic Failure: ${response.data.error}`);
      } else {
        addLog(`[SUCCESS] Intelligence generation complete.`);
      }
      console.log("Transmission Complete:", response.data);
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message;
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
            <Tooltip contentStyle={{ backgroundColor: 'var(--glass-bg)', border: '1px solid var(--border-primary)', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }} />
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
            <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: 'var(--glass-bg)', border: '1px solid var(--border-primary)', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }} />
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
            <Tooltip contentStyle={{ backgroundColor: 'var(--glass-bg)', border: '1px solid var(--border-primary)', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }} />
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

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] p-8 transition-colors duration-500">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-[var(--border-primary)] pb-6">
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
          <div className="flex items-center gap-6">
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="w-10 h-10 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-primary)] flex items-center justify-center hover:scale-110 transition-all shadow-lg text-lg"
              title="Toggle Cortex visibility"
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              <span className="text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)]">Operational</span>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Controls */}
          <div className="lg:col-span-4 space-y-8">
            <div className="bg-[var(--bg-secondary)] p-8 rounded-[2.5rem] border border-[var(--border-primary)] shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--accent-primary)] opacity-[0.03] rounded-full blur-3xl -mr-16 -mt-16 group-hover:opacity-[0.08] transition-opacity"></div>

              <div className="flex items-center gap-4 mb-8">
                <div className="w-1.5 h-10 bg-[var(--accent-primary)] rounded-full"></div>
                <h2 className="text-xl font-black uppercase tracking-tighter">Dataset HUB</h2>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)]">Dataset Input Source</label>
                  <label className="flex items-center justify-between w-full bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-xl px-5 py-4 cursor-pointer hover:border-[var(--accent-primary)]/50 transition-all group">
                    <input type="file" accept=".csv" className="hidden" onChange={handleFileChange} />
                    <span className="text-[11px] font-bold text-[var(--text-secondary)] truncate">
                      {file ? file.name : "Select Data Stream"}
                    </span>
                  </label>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)]">Target Vector Path</label>
                  <select
                    className="w-full bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-xl px-5 py-4 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/50 transition-all appearance-none cursor-pointer"
                    value={target}
                    disabled={headers.length === 0}
                    onChange={(e) => setTarget(e.target.value)}
                  >
                    {headers.length === 0 ? (
                      <option value="">Awaiting Vector Sync...</option>
                    ) : (
                      headers.map(h => (
                        <option key={h} value={h} className="bg-[var(--bg-secondary)]">{h}</option>
                      ))
                    )}
                  </select>
                </div>

                <button
                  onClick={handleTrain}
                  disabled={loading}
                  className="w-full bg-[var(--accent-primary)] text-white font-black py-5 rounded-2xl uppercase tracking-tighter text-sm italic shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  {loading ? "SEARCHING CORTEX SPACE..." : "EXECUTE PIPELINE"}
                </button>
              </div>
            </div>

            <div className="bg-[var(--bg-secondary)] rounded-3xl border border-[var(--border-primary)] shadow-2xl overflow-hidden h-64 flex flex-col">
              <div className="px-5 py-3 border-b border-[var(--border-primary)] flex items-center gap-2 bg-white/[0.02]">
                <div className="w-2 h-2 rounded-full bg-red-400"></div>
                <div className="w-2 h-2 rounded-full bg-orange-400"></div>
                <div className="w-2 h-2 rounded-full bg-green-400"></div>
                <span className="text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)] ml-3">Cortex IDE Logs</span>
              </div>
              <div className="p-5 font-mono text-[11px] leading-relaxed text-[var(--text-secondary)] overflow-y-auto custom-scrollbar flex-1 whitespace-pre-wrap">
                {logs.length > 0 ? logs.map((log, i) => (
                  <div key={i} className="mb-1"><span className="text-[var(--accent-primary)]/50 mr-2">»</span>{log}</div>
                )) : "[SYSTEM] Cortex Engine Idle. Ready for dataset sync."}
              </div>
            </div>
          </div>

          {/* Right Column: Analytics */}
          <div className="lg:col-span-8 space-y-8">
            {loading ? (
              <div className="h-[600px] bg-[var(--bg-secondary)] border-2 border-dashed border-[var(--border-primary)] rounded-[3rem] flex flex-col items-center justify-center gap-4">
                <div className="w-12 h-12 border-4 border-[var(--accent-primary)]/20 border-t-[var(--accent-primary)] rounded-full animate-spin"></div>
                <p className="text-xl font-black uppercase italic tracking-tighter animate-pulse">Training Cortex Models...</p>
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
                  {/* Confusion Matrix (Left-side visualization) */}
                  <div className="lg:col-span-4 bg-[var(--bg-secondary)] p-8 rounded-3xl border border-[var(--border-primary)] shadow-2xl">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)] mb-6">Confusion Matrix</h3>
                    {results.best_model?.confusion_matrix ? (
                      <div className="space-y-6">
                        <div className="text-center">
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--accent-primary)]">Predicted</span>
                          <div className="grid grid-cols-2 mt-2 ml-16">
                            <span className="text-[10px] font-bold text-[var(--text-secondary)]">Yes</span>
                            <span className="text-[10px] font-bold text-[var(--text-secondary)]">No</span>
                          </div>
                        </div>

                        <div className="flex">
                          <div className="flex flex-col justify-around mr-4 pt-4 shrink-0">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-black uppercase vertical-text origin-center -rotate-90 text-[var(--accent-primary)]">Actual</span>
                              <div className="flex flex-col gap-8">
                                <span className="text-[10px] font-bold text-[var(--text-secondary)]">Yes</span>
                                <span className="text-[10px] font-bold text-[var(--text-secondary)]">No</span>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-px bg-[var(--border-primary)] border border-[var(--border-primary)] rounded-lg overflow-hidden flex-1">
                            {Array.isArray(results.best_model.confusion_matrix) &&
                              results.best_model.confusion_matrix.flat().map((val, i) => (
                                <div key={i} className="bg-[var(--bg-primary)] p-6 flex items-center justify-center group relative overflow-hidden">
                                  <div className="absolute inset-0 bg-[var(--accent-primary)] opacity-[0.03] group-hover:opacity-[0.1] transition-opacity"></div>
                                  <span className={`text-2xl font-mono font-black ${i === 0 || i === 3 ? 'text-green-500' : 'text-red-500'}`}>{val}</span>
                                </div>
                              ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="h-full flex items-center justify-center text-[var(--text-secondary)] font-black uppercase italic text-[10px] text-center p-8 border border-dashed border-[var(--border-primary)] rounded-2xl">
                        {results.problem_type === 'regression' ? "Regression Topology Active: Matrix Not Applicable" : "No Matrix Data"}
                      </div>
                    )}
                  </div>

                  {/* Trends & Comparisons */}
                  <div className="lg:col-span-8 space-y-8">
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
                      <div className="flex-1">
                        <ResponsiveContainer width="100%" height="100%">
                          {renderGraph()}
                        </ResponsiveContainer>
                      </div>
                    </div>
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
              </div>
            ) : (
              <div className="h-[600px] border-2 border-dashed border-[var(--border-primary)] rounded-[3rem] flex flex-col items-center justify-center text-center p-12 opacity-50">
                <div className="w-24 h-24 mb-6 relative">
                  <div className="absolute inset-0 border-4 border-[var(--accent-primary)]/20 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-[var(--accent-primary)] border-t-transparent rounded-full animate-[spin_3s_linear_infinite]"></div>
                </div>
                <h3 className="text-2xl font-black uppercase italic tracking-tighter mb-4 text-[var(--text-primary)]">Cortex Link Idle</h3>
                <p className="max-w-xs text-[var(--text-secondary)] text-sm font-medium leading-relaxed">
                  Platform awaiting synchronization with dataset input vector to initialize AutoML sequence.
                </p>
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
