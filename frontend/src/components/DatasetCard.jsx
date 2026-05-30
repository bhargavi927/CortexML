import React from 'react';

const DatasetCard = ({ datasetInfo }) => {
    if (!datasetInfo) return null;

    const stats = [
        { label: 'Total Rows', value: datasetInfo.rows, icon: '📊' },
        { label: 'Columns', value: datasetInfo.columns, icon: '📋' },
        { label: 'Missing', value: datasetInfo.missing_values_total, icon: '⚠️' },
        { label: 'Type', value: datasetInfo.problem_type, icon: '🧠', highlight: true },
    ];

    return (
        <div className="bg-card p-6 rounded-2xl border border-white/5 shadow-2xl space-y-6">
            <div className="space-y-2">
                <h2 className="text-sm font-bold uppercase tracking-widest text-secondary">Dataset Intel</h2>
                <p className="text-xs text-slate-500">Live profiling metrics</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
                {stats.map((stat, i) => (
                    <div key={i} className="bg-background/40 p-4 rounded-xl border border-white/5 flex flex-col gap-1">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter flex items-center gap-1">
                            <span>{stat.icon}</span> {stat.label}
                        </span>
                        <span className={`text-lg font-mono font-bold ${stat.highlight ? 'text-secondary' : 'text-white'}`}>
                            {stat.value}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default DatasetCard;
