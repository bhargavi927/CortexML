import React from 'react';

const DatasetPanel = ({ datasetInfo, onUpload, onTrain, loading, targetColumn, setTargetColumn }) => {
    if (!datasetInfo) {
        return (
            <div className="bg-card p-10 rounded-[2rem] border border-white/5 flex flex-col items-center justify-center text-center gap-6 group hover:border-primary/20 transition-all duration-500 relative overflow-hidden">
                <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:scale-110 transition-transform">
                    <svg className="w-8 h-8 text-primary/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                </div>
                <div className="space-y-1 relative">
                    <p className="text-lg font-bold text-white">Initialize ML Sector</p>
                    <p className="text-sm text-slate-500 max-w-xs">Upload your CSV dataset to begin Cortex architecture search</p>
                </div>
                <label className="relative px-8 py-4 bg-primary text-background font-black rounded-xl cursor-pointer hover:shadow-[0_0_30px_rgba(0,245,160,0.3)] transition-all active:scale-95 uppercase tracking-tight text-sm">
                    Select Dataset
                    <input type="file" accept=".csv" onChange={onUpload} className="hidden" />
                </label>
            </div>
        );
    }

    const stats = [
        { label: 'Samples', value: datasetInfo.rows, icon: '📊', color: 'text-primary' },
        { label: 'Dimensions', value: datasetInfo.columns, icon: '📋', color: 'text-secondary' },
        { label: 'Null Vector', value: datasetInfo.missing_values_total, icon: '⚠️', color: 'text-amber-400' },
        { label: 'Engine Mode', value: datasetInfo.problem_type, icon: '🧠', color: 'text-accent' },
    ];

    return (
        <div className="space-y-6 animate-in fade-in duration-700">
            <div className="grid grid-cols-2 gap-4">
                {stats.map((stat) => (
                    <div key={stat.label} className="bg-card p-5 rounded-2xl border border-white/5 flex flex-col gap-2 group hover:border-white/10 transition-all">
                        <div className="flex items-center gap-2">
                            <span className="text-lg">{stat.icon}</span>
                            <span className="text-[10px] uppercase font-black tracking-[0.15em] text-slate-500 whitespace-nowrap">{stat.label}</span>
                        </div>
                        <span className={`text-xl font-mono font-black tracking-tight ${stat.color}`}>{stat.value}</span>
                    </div>
                ))}
            </div>

            <div className="bg-card p-6 rounded-2xl border border-white/5 space-y-5">
                <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-[0.2em] text-slate-500">Pipeline Config</label>
                    <div className="relative">
                        <select
                            value={targetColumn}
                            onChange={(e) => setTargetColumn(e.target.value)}
                            className="w-full bg-background border border-white/10 rounded-xl px-4 py-4 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/50 text-white appearance-none cursor-pointer"
                        >
                            {datasetInfo.column_names.map(col => (
                                <option key={col} value={col}>{col}</option>
                            ))}
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 9l-7 7-7-7" /></svg>
                        </div>
                    </div>
                </div>

                <button
                    onClick={onTrain}
                    disabled={loading}
                    className="w-full bg-primary text-background font-black py-4 rounded-xl shadow-[0_4px_20px_rgba(0,245,160,0.15)] hover:shadow-[0_0_30px_rgba(0,245,160,0.4)] transition-all active:scale-95 disabled:opacity-50 uppercase tracking-tight"
                >
                    Execute Cortex Training
                </button>
            </div>
        </div>
    );
};

export default DatasetPanel;
