import React from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

const Chart = ({ results }) => {
    if (!results) return null;

    const isClassification = results.problem_type === 'classification';

    const data = {
        labels: results.leaderboard.map(m => m.model),
        datasets: [
            {
                label: isClassification ? 'F1 Score' : 'R2 Score',
                data: results.leaderboard.map(m => isClassification ? m.f1_score : m.r2_score),
                backgroundColor: '#8B5CF6',
                borderRadius: 8,
                barThickness: 40,
            },
        ],
    };

    const options = {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#111827',
                titleFont: { family: 'Inter', size: 12 },
                bodyFont: { family: 'JetBrains Mono', size: 11 },
                borderColor: 'rgba(255, 255, 255, 0.1)',
                borderWidth: 1,
                padding: 12,
                cornerRadius: 12,
            }
        },
        scales: {
            x: {
                grid: { color: 'rgba(255, 255, 255, 0.05)' },
                ticks: { color: '#64748b', font: { family: 'JetBrains Mono', size: 10 } },
                min: 0,
                max: 1.0,
            },
            y: {
                grid: { display: false },
                ticks: { color: '#E5E7EB', font: { family: 'Inter', size: 11, weight: 'bold' } },
            }
        }
    };

    return (
        <div className="bg-card p-6 rounded-2xl border border-white/5 shadow-2xl h-full flex flex-col gap-6">
            <div className="space-y-1">
                <h2 className="text-sm font-bold uppercase tracking-widest text-accent">Performance Matrix</h2>
                <p className="text-xs text-slate-500">Visual scoring distribution</p>
            </div>
            <div className="flex-1 min-h-[300px]">
                <Bar data={data} options={options} />
            </div>
        </div>
    );
};

export default Chart;
