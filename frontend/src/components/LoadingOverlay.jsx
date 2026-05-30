import React from 'react';

const LoadingOverlay = ({ message = "Training Models..." }) => {
    return (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background/80 backdrop-blur-xl animate-in fade-in duration-500">
            <div className="relative">
                {/* Animated Spinners */}
                <div className="w-24 h-24 rounded-full border-4 border-white/5 border-t-primary animate-spin"></div>
                <div className="absolute inset-0 w-24 h-24 rounded-full border-4 border-transparent border-b-secondary animate-spin-slow"></div>
                <div className="absolute inset-4 w-16 h-16 rounded-full border-2 border-white/5 border-l-accent animate-pulse"></div>

                {/* Central Pulse */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full shadow-[0_0_20px_#fff]"></div>
                </div>
            </div>

            <div className="mt-10 text-center space-y-3">
                <h3 className="text-2xl font-black text-white tracking-tight uppercase italic animate-pulse">
                    {message}
                </h3>
                <p className="text-sm font-mono text-slate-500 tracking-widest uppercase">
                    Cortex nexus synchronization in progress
                </p>
            </div>

            <style jsx>{`
        .animate-spin-slow {
          animation: spin 3s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
        </div>
    );
};

export default LoadingOverlay;
