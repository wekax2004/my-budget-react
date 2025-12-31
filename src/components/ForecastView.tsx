import React, { useMemo } from 'react';
import { useData } from '../context/DataContext';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

export const ForecastView: React.FC<{ isMini?: boolean }> = ({ isMini = false }) => {
    const { transactions, categories, recurring } = useData();

    // 1. Calculate Current Balance
    const balance = useMemo(() => {
        return transactions.reduce((acc, tx) => {
            const cat = categories.find(c => c.id === tx.catId);
            if (cat?.type === 'income') acc += tx.amount;
            else acc -= tx.amount;
            return acc;
        }, 0);
    }, [transactions, categories]);

    // 2. Generate Projection Data (Next 30 Days)
    const projection = useMemo(() => {
        const days = [];
        const balances = [];
        let currentSimulatedBalance = balance;

        const today = new Date();

        // Mini view: only 7 days, Full view: 30 days
        const limit = isMini ? 14 : 30;

        for (let i = 0; i < limit; i++) {
            const date = new Date();
            date.setDate(today.getDate() + i);
            const dayOfMonth = date.getDate();

            // Apply Recurring Items (Simplified)
            let dailyChange = 0;
            recurring.forEach(rec => {
                const recDay = new Date(rec.nextDate).getDate();
                if (dayOfMonth === recDay) {
                    const cat = categories.find(c => c.id === rec.catId);
                    if (cat?.type === 'income') dailyChange += rec.amount;
                    else dailyChange -= rec.amount;
                }
            });

            // Apply Average Daily Spend
            dailyChange -= 50;
            currentSimulatedBalance += dailyChange;

            days.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
            balances.push(currentSimulatedBalance);
        }

        return { labels: days, data: balances };
    }, [balance, recurring, categories, isMini]);

    const data = {
        labels: projection.labels,
        datasets: [
            {
                label: 'Projected Balance',
                data: projection.data,
                borderColor: 'rgb(75, 192, 192)',
                backgroundColor: 'rgba(75, 192, 192, 0.5)',
                tension: 0.4,
                fill: true,
                pointRadius: isMini ? 0 : 3, // Hide points in mini
            }
        ]
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false, // Critical for mini view sizing
        plugins: {
            legend: {
                display: !isMini, // Hide legend in mini
                position: 'top' as const,
            },
            title: {
                display: !isMini, // Hide title in mini
                text: '30-Day Financial Forecast 🔮',
            },
        },
        scales: {
            y: {
                display: !isMini, // Hide y-axis in mini for cleaner look
                grid: { color: '#f3f4f6' }
            },
            x: {
                display: !isMini, // Hide x-axis in mini
                grid: { display: false }
            }
        }
    };

    return (
        <div className={`bg-white ${isMini ? '' : 'p-4 rounded-2xl shadow-sm border border-gray-100'} w-full h-full`}>
            {/* If mini, use fixed small height. If full, fill container */}
            <div style={{ height: isMini ? 100 : 300 }}>
                <Line data={data} options={options} />
            </div>
            {!isMini && (
                <div className="mt-4 text-xs text-gray-400 text-center">
                    * Projection based on recurring bills + estimated ₪50/day spending.
                </div>
            )}
        </div>
    );
};
