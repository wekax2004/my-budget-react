import { useMemo } from 'react';
import { useData } from '../context/DataContext';

export const useAnalytics = () => {
    const { transactions, categories } = useData();

    const analytics = useMemo(() => {
        if (!transactions.length) return null;

        // 1. Total Spend
        const totalSpend = transactions.reduce((sum, t) => sum + t.amount, 0);

        // 2. Category Breakdown (Pie Chart)
        const catMap = transactions.reduce((acc, tx) => {
            const cat = categories.find(c => c.id === tx.catId);
            const name = cat ? cat.name : 'Unknown';
            const color = cat?.color; // Let simple strings pass

            if (!acc[name]) {
                acc[name] = { name, value: 0, color: color || '#8884d8', icon: cat?.icon || '?' };
            }
            acc[name].value += tx.amount;
            return acc;
        }, {} as Record<string, { name: string, value: number, color: string, icon: string }>);

        const categoryData = Object.values(catMap).sort((a, b) => b.value - a.value);

        // 3. Daily Trend (Bar Chart, Last 7 Days)
        const today = new Date();
        const last7Days = Array.from({ length: 7 }, (_, i) => {
            const d = new Date();
            d.setDate(today.getDate() - (6 - i));
            return d.toISOString().slice(0, 10);
        });

        const dailyMap = new Map<string, number>();
        transactions.forEach(t => {
            const dateStr = t.date.toDate().toISOString().slice(0, 10);
            const current = dailyMap.get(dateStr) || 0;
            dailyMap.set(dateStr, current + t.amount);
        });

        const dailyData = last7Days.map(date => ({
            date: date.slice(5).replace('-', '/'), // MM/DD
            amount: dailyMap.get(date) || 0
        }));

        return {
            totalSpend,
            categoryData,
            dailyData
        };

    }, [transactions, categories]);

    return analytics;
};

// Simple hash for stable colors
const getRandomColor = (id: string) => {
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
        hash = id.charCodeAt(i) + ((hash << 5) - hash);
    }
    const c = (hash & 0x00FFFFFF).toString(16).toUpperCase();
    return '#' + '00000'.substring(0, 6 - c.length) + c;
};
