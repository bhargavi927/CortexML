import React from 'react';

const Header = ({ results }) => {
    return (
        <div className="mb-10 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-1">
                    <h1 className="text-4xl font-black text-white tracking-tight leading-none uppercase italic">
                        NeuroLens <span className="text-primary">AutoML</span> Workspace
                    </h1>
                    <p className="text-slate-400 font-medium tracking-wide">
                        Train, Analyze, and Compare Machine Learning Models
                    </p>
                </div>

                {/* System Badges */}
                <div className="flex flex-wrap gap-3">
                    {results && (
                        <>
                            <Badge label="Problem" value={results.problem_type} color="secondary" />
                            <Badge label="Model" value={results.best_model.name} color="accent" />
                            <Badge label="Performance" value={results.best_model.score} color="primary" />
                        </>
                    )}
                </div>
            </div>
            <div className="h-px w-full bg-gradient-to-r from-white/10 via-white/5 to-transparent"></div>
        </div>
    );
};

const Badge = ({ label, value, color }) => {
    const colorMap = {
        primary: 'border-primary/20 bg-primary/10 text-primary',
        secondary: 'border-secondary/20 bg-secondary/10 text-secondary',
        accent: 'border-accent/20 bg-accent/10 text-accent',
    };

    return (
        <div className={`px-4 py-2 rounded-xl border ${colorMap[color]} backdrop-blur-md flex flex-col items-start gap-0.5`}>
            <span className="text-[9px] uppercase font-black tracking-widest opacity-60 leading-none">{label}</span>
            <span className="text-sm font-bold tracking-tight whitespace-nowrap">{value}</span>
        </div>
    );
};

export default Header;
