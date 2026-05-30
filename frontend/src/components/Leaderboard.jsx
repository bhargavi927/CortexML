import React from 'react';

const Leaderboard = ({ results }) => {
    if (!results) return null;

    const isClassification = results.problem_type === 'classification';
    const bestModelName = results.best_model.name;
    const primaryMetric = isClassification ? 'f1_score' : 'r2_score';

    return (
        <div className="bg-card rounded-[2rem] border border-white/5 shadow-2xl overflow-hidden flex flex-col h-full">
            <div className="p-8 border-b border-white/5 space-y-1 bg-white/[0.02]">
                <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-accent">Optimization Cortex Leaderboard</h2>
                <p className="text-xs text-slate-500 font-medium tracking-wide">Comparative Cortex performance metrics</p>
            </div>

            <div className="overflow-x-auto flex-1">
                <table className="w-full text-left text-xs border-collapse">
                    <thead>
                        <tr className="bg-background/20 text-slate-500 uppercase font-black tracking-widest border-b border-white/5">
                            <th className="px-8 py-5">Rank</th>
                            <th className="px-8 py-5">Model Sector</th>
                            <th className="px-8 py-5">Performance Map</th>
                            <th className="px-8 py-5 text-right whitespace-nowrap">Score</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {results.leaderboard.map((m) => {
                            const score = m[primaryMetric];
                            const isBest = m.model === bestModelName;

                            return (
                                <tr
                                    key={m.rank}
                                    className={`group transition-all duration-300 ${isBest ? 'bg-accent/10' : 'hover:bg-white/5'}`}
                                >
                                    <td className="px-8 py-6">
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black font-mono shadow-sm transition-transform group-hover:scale-110 ${m.rank === 1 ? 'bg-accent text-white shadow-accent/20' :
                                            m.rank === 2 ? 'bg-secondary text-background shadow-secondary/20' :
                                                m.rank === 3 ? 'bg-primary text-background shadow-primary/20' :
                                                    'bg-slate-800 text-slate-400'
                                            }`}>
                                            {m.rank}
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex flex-col gap-1">
                                            <span className={`text-sm font-black tracking-tight ${isBest ? 'text-white' : 'text-slate-300'}`}>
                                                {m.model}
                                            </span>
                                            {isBest && (
                                                <span className="text-[9px] font-black uppercase tracking-widest text-accent flex items-center gap-1">
                                                    <span className="w-1 h-1 rounded-full bg-accent"></span> Optimal Cortex Candidate
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 min-w-[200px]">
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                                                <span>Reliability Cortex Vector</span>
                                                <span>{Math.round(score * 100)}%</span>
                                            </div>
                                            <div className="h-1.5 w-full bg-background rounded-full overflow-hidden border border-white/5">
                                                <div
                                                    className={`h-full rounded-full transition-all duration-1000 ease-out ${isBest ? 'bg-accent shadow-[0_0_10px_rgba(0,51,102,0.4)]' : 'bg-slate-700'}`}
                                                    style={{ width: `${score * 100}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <span className={`font-mono font-black text-base ${isBest ? 'text-accent' : 'text-slate-400'}`}>
                                            {score.toFixed(4)}
                                        </span>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Leaderboard;
