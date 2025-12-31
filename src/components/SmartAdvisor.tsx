import React, { useMemo } from 'react';
import { useData } from '../context/DataContext';

export const SmartAdvisor: React.FC = () => {
    const { categories, transactions, recurring } = useData();

    const advice = useMemo(() => {
        const tips: { type: 'warning' | 'info' | 'success', text: string }[] = [];
        const currentMonth = new Date().toISOString().slice(0, 7);

        // 1. Check Budgets
        categories.forEach(cat => {
            if (cat.budget && cat.budget > 0) {
                const spent = transactions
                    .filter(t => t.catId === cat.id && t.date.toDate().toISOString().startsWith(currentMonth))
                    .reduce((sum, t) => sum + t.amount, 0);

                if (spent > cat.budget) {
                    tips.push({ type: 'warning', text: `You've exceeded your ${cat.name} budget by ₪${(spent - cat.budget).toFixed(0)}.` });
                } else if (spent > cat.budget * 0.9) {
                    tips.push({ type: 'warning', text: `Careful! You're at 90% of your ${cat.name} budget.` });
                }
            }
        });

        // 2. Check Bills
        const today = new Date();
        recurring.forEach(rec => {
            const nextDate = new Date(rec.nextDate);
            const daysUntil = Math.ceil((nextDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

            if (daysUntil >= 0 && daysUntil <= 3) {
                tips.push({ type: 'info', text: `Reminder: ${rec.name} (₪${rec.amount}) is due ${daysUntil === 0 ? 'today' : `in ${daysUntil} days`}.` });
            }
        });

        if (tips.length === 0) {
            tips.push({ type: 'success', text: "Everything looks good! You're staying within your budgets. 🎉" });
        }

        return tips.slice(0, 3); // Top 3 tips
    }, [categories, transactions, recurring]);

    return (
        <div className="bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 -mt-2 -mr-2 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>

            <div className="flex items-center gap-2 mb-3">
                <span className="text-xl">🤖</span>
                <h3 className="font-bold text-lg">Smart Advisor</h3>
            </div>

            <div className="space-y-2">
                {advice.map((tip, i) => (
                    <div key={i} className={`text-sm p-2 rounded-lg bg-white/10 backdrop-blur-md border border-white/10 flex gap-2 items-start`}>
                        <span className="mt-0.5">{tip.type === 'warning' ? '⚠️' : tip.type === 'success' ? '✅' : '💡'}</span>
                        <span className="opacity-90">{tip.text}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};
