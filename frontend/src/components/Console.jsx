import React, { useEffect, useRef } from 'react';

const Console = ({ logs }) => {
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [logs]);

    return (
        <div className="bg-[#050A12] rounded-[2rem] border border-white/5 shadow-2xl flex flex-col overflow-hidden h-full min-h-[300px]">
            {/* Terminal Header */}
            <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                <div className="flex items-center gap-4">
                    <div className="flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/40"></div>
                        <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/40"></div>
                        <div className="w-3 h-3 rounded-full bg-primary/20 border border-primary/40"></div>
                    </div>
                    <div className="h-4 w-px bg-white/10 mx-2"></div>
                    <span className="text-[10px] uppercase font-black tracking-[0.2em] text-slate-500">Cortex Core Terminal</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse shadow-[0_0_8px_#00F5A0]"></div>
                    <span className="text-[9px] font-bold text-primary uppercase">Active Session</span>
                </div>
            </div>

            {/* Terminal Content */}
            <div
                ref={scrollRef}
                className="flex-1 p-6 font-mono text-[11px] leading-relaxed space-y-2 overflow-y-auto custom-scrollbar selection:bg-primary/20 selection:text-primary"
            >
                {logs.length === 0 ? (
                    <div className="text-slate-700 italic flex items-center gap-3">
                        <span className="text-primary font-bold animate-pulse">#</span>
                        Awaiting Cortex nexus link...
                    </div>
                ) : (
                    logs.map((log, i) => {
                        const isError = log.includes('[ERROR]');
                        const isComplete = log.includes('[COMPLETE]');
                        const isTraining = log.includes('[TRAINING]');
                        const isInfo = log.includes('[INFO]');

                        let color = 'text-slate-500';
                        let prefix = '>>';

                        if (isError) { color = 'text-red-400'; prefix = '!!'; }
                        if (isComplete) { color = 'text-primary font-bold'; prefix = 'OK'; }
                        if (isTraining) { color = 'text-secondary'; prefix = '..'; }
                        if (isInfo) { color = 'text-blue-400'; prefix = 'IF'; }

                        return (
                            <div key={i} className={`flex gap-4 group transition-all duration-300 animate-in fade-in slide-in-from-left-2`}>
                                <div className="flex gap-2">
                                    <span className="text-slate-800 select-none w-4">{prefix}</span>
                                    <span className="text-slate-700 select-none">{(i + 1).toString().padStart(3, '0')}</span>
                                </div>
                                <span className={`${color} break-all`}>{log}</span>
                            </div>
                        );
                    })
                )}
                <div className="h-4"></div>
            </div>
        </div>
    );
};

export default Console;
