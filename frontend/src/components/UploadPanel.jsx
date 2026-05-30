import React from 'react';

const UploadPanel = ({ onUpload, onTrain, datasetInfo, targetColumn, setTargetColumn, loading }) => {
    return (
        <div className="bg-card p-8 rounded-[2rem] border border-white/5 shadow-2xl space-y-8 group hover:border-white/10 transition-all">
            <div className="space-y-1">
                <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Cortex Pipeline Config</h2>
                <p className="text-xs text-slate-500 font-medium tracking-wide">Initialize optimization sector</p>
            </div>

            <div className="space-y-6">
                {/* File Input (Part 6 Requirement) */}
                <div className="space-y-3">
                    <label className="text-[10px] uppercase font-black tracking-widest text-slate-600 block ml-1">Dataset Vector Stream</label>
                    <div className="relative overflow-hidden bg-background/50 border border-white/5 rounded-xl block">
                        <input
                            type="file"
                            accept=".csv"
                            onChange={onUpload}
                            className="w-full text-xs text-slate-500 file:mr-4 file:py-3 file:px-6 file:border-0 file:text-[10px] file:font-black file:uppercase file:tracking-widest file:bg-primary/20 file:text-primary hover:file:bg-primary/30 transition-all cursor-pointer"
                        />
                    </div>
                </div>

                {/* Target Input (Part 6 Requirement) */}
                <div className="space-y-3">
                    <label className="text-[10px] uppercase font-black tracking-widest text-slate-600 block ml-1">Target Dimension</label>
                    <input
                        type="text"
                        placeholder="Enter target column"
                        value={targetColumn}
                        onChange={(e) => setTargetColumn(e.target.value)}
                        className="w-full bg-background border border-white/5 rounded-xl px-5 py-4 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/40 text-white placeholder:text-slate-700 transition-all"
                    />
                </div>

                {/* Train Button (Part 6 Requirement) */}
                <button
                    onClick={onTrain}
                    disabled={loading}
                    className="w-full bg-primary text-white font-black py-5 rounded-xl shadow-[0_0_40px_rgba(0,51,102,0.15)] hover:shadow-[0_0_50px_rgba(0,51,102,0.4)] transition-all active:scale-95 disabled:opacity-50 uppercase tracking-tighter text-sm italic"
                >
                    {loading ? 'Cortex Search in Progress...' : 'Execute Cortex Training'}
                </button>
            </div>

            {datasetInfo && (
                <div className="pt-4 border-t border-white/5 animate-in fade-in duration-500">
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-600">
                        <span>SAMPLES DETECTED</span>
                        <span className="text-primary font-mono">{datasetInfo.rows}</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UploadPanel;
