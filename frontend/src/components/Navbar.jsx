import React from 'react';

const Navbar = ({ isConnected }) => {
    return (
        <nav className="flex items-center justify-between px-8 py-4 bg-card border-b border-white/5 sticky top-0 z-50">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-[0_0_15px_rgba(0,245,160,0.3)]">
                    <span className="text-background font-black text-xl">N</span>
                </div>
                <h1 className="text-xl font-bold tracking-tight text-white">
                    NeuroLens <span className="text-primary">AutoML</span>
                </h1>
            </div>

            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 bg-background/50 px-3 py-1.5 rounded-full border border-white/5">
                    <div className={`w-2 h-2 rounded-full animate-pulse ${isConnected ? 'bg-primary shadow-[0_0_8px_#00F5A0]' : 'bg-red-500 shadow-[0_0_8px_#ef4444]'}`}></div>
                    <span className="text-xs font-medium text-slate-400">
                        {isConnected ? 'Backend Connected' : 'Backend Disconnected'}
                    </span>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
