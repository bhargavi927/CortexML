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

const ChartPanel = ({ results }) => {
    if (!results) return null;

    const isClassification = results.problem_type === 'classification';
    const primaryMetric = isClassification ? 'f1_score' : 'r2_score';

    const data = {
        labels: results.leaderboard.map(m => m.model),
        datasets: [
            {
                label: isClassification ? 'F1 Score' : 'R2 Score',
                data: results.leaderboard.map(m => m[primaryMetric]),
                backgroundColor: (context) => {
                    const char = context.chart;
                    const { ctx, chartArea } = char;
                    if (!chartArea) return null;
                    const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
                    gradient.addColorStop(0, 'rgba(139, 92, 246, 0.1)');
                    gradient.addColorStop(1, 'rgba(139, 92, 246, 0.8)');
                    return gradient;
                },
                borderRadius: 12,
                borderWidth: 0,
                barThickness: 32,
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
                titleFont: { family: 'Inter', size: 12, weight: 'bold' },
                bodyFont: { family: 'JetBrains Mono', size: 11 },
                borderColor: 'rgba(255, 255, 255, 0.1)',
                borderWidth: 1,
                padding: 16,
                cornerRadius: 16,
                displayColors: false,
            }
        },
        scales: {
            x: {
                grid: { color: 'rgba(255, 255, 255, 0.03)', drawBorder: false },
                ticks: { color: '#64748b', font: { family: 'JetBrains Mono', size: 10 } },
                min: 0,
                max: 1.0,
            },
            y: {
                grid: { display: false, drawBorder: false },
                ticks: {
                    color: '#E5E7EB',
                    font: { family: 'Inter', size: 11, weight: '600' },
                    padding: 12
                },
            }
        }
    };

    return (
        <div className="bg-card p-8 rounded-[2rem] border border-white/5 shadow-2xl h-full flex flex-col gap-8 transition-all hover:border-white/10">
            <div className="flex items-center justify-between">
                <div className="space-y-1">
                    <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-accent">Performance Matrix</h2>
                    <p className="text-xs text-slate-500 font-medium tracking-wide">Neural variance distribution</p>
                </div>
                <div className="flex gap-2">
                    <div className="w-2 h-2 rounded-full bg-accent"></div>
                    <div className="w-2 h-2 rounded-full bg-white/10"></div>
                    <div className="w-2 h-2 rounded-full bg-white/10"></div>
                </div>
            </div>
            <div className="flex-1 min-h-[350px]">
                <Bar data={data} options={options} />
            </div>
        </div>
    );
};

export default ChartPanel;
