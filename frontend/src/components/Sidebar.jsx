import React from 'react';

const Sidebar = ({ isConnected }) => {
    const navItems = [
        { name: 'Workspace', icon: '⚡', active: true },
        { name: 'Models', icon: '🤖', active: false },
        { name: 'Datasets', icon: '📂', active: false },
        { name: 'System Status', icon: '📶', active: false },
    ];

    return (
        <aside className="w-[260px] h-screen bg-card border-r border-white/5 flex flex-col fixed left-0 top-0 overflow-hidden z-40">
            {/* Logo Section */}
            <div className="p-8 border-b border-white/5">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center shadow-[0_0_20px_rgba(0,51,102,0.25)]">
                        <span className="text-white font-black text-2xl">C</span>
                    </div>
                    <span className="text-xl font-black tracking-tight text-white uppercase italic">Cortex<span className="text-primary italic">ML</span></span>
                </div>
            </div>

            {/* Nav Section */}
            <nav className="flex-1 p-4 space-y-2 mt-4">
                {navItems.map((item) => (
                    <div
                        key={item.name}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all duration-300 ${item.active
                            ? 'bg-primary/10 text-primary border border-primary/20 shadow-[0_0_15px_rgba(0,245,160,0.05)]'
                            : 'text-slate-500 hover:text-slate-200 hover:bg-white/5'
                            }`}
                    >
                        <span className="text-lg">{item.icon}</span>
                        <span className="text-sm font-bold tracking-wide">{item.name}</span>
                    </div>
                ))}
            </nav>

            {/* Status Section */}
            <div className="p-6 border-t border-white/5 bg-background/30">
                <div className="flex items-center justify-between bg-black/40 p-4 rounded-2xl border border-white/5">
                    <div className="flex flex-col gap-0.5">
                        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Cortex Engine</span>
                        <span className="text-xs font-mono text-slate-300">v2.4.0-prod</span>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                        <div className={`w-2.5 h-2.5 rounded-full ${isConnected ? 'bg-primary shadow-[0_0_10px_#00F5A0]' : 'bg-red-500 animate-pulse'} `}></div>
                        <span className="text-[9px] font-bold text-slate-500 uppercase">
                            {isConnected ? 'Online' : 'Offline'}
                        </span>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
