import { useMemo } from 'react';
import { useData } from '../context/DataContext';
import { Settings } from 'lucide-react';

interface Props {
    limit?: number;
    onCategoryClick?: (catId: string) => void;
    onEditCategory?: (catId: string) => void;
}

export const BudgetProgress: React.FC<Props> = ({ limit, onCategoryClick, onEditCategory }) => {
    const { categories, transactions } = useData();

    const budgetData = useMemo(() => {
        // Filter mainly for current month expenses
        const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM

        let data = categories
            .filter(cat => cat.budget && cat.budget > 0) // Only cats with budget
            .map(cat => {
                // Sum expenses for this cat in current month
                const spent = transactions
                    .filter(tx =>
                        tx.catId === cat.id &&
                        tx.date.toDate().toISOString().slice(0, 7) === currentMonth
                    )
                    .reduce((sum, tx) => sum + tx.amount, 0);

                const percent = Math.min((spent / (cat.budget || 1)) * 100, 100);
                const isOver = spent > (cat.budget || 0);

                return {
                    ...cat,
                    spent,
                    percent,
                    isOver
                };
            })
            .sort((a, b) => b.percent - a.percent); // Show highest usage first

        if (limit) {
            data = data.slice(0, limit);
        }
        return data;
    }, [categories, transactions, limit]);

    if (budgetData.length === 0) return null;

    return (
        <div className="space-y-4">
            <h3 className="font-bold text-gray-800 flex items-center gap-2">
                <span className="w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-lg">🎯</span>
                Budget Goals
            </h3>
            <div className="grid gap-3">
                {budgetData.map(cat => (
                    <div
                        key={cat.id}
                        onClick={() => onCategoryClick && onCategoryClick(cat.id)}
                        className={`bg-white p-4 rounded-xl shadow-sm border border-gray-100 transition-all ${onCategoryClick ? 'cursor-pointer hover:shadow-md active:scale-[0.98]' : ''}`}
                    >
                        <div className="flex justify-between items-center mb-2">
                            <div className="flex items-center gap-2">
                                <span className="text-xl">{cat.icon}</span>
                                <span className="font-medium text-gray-700">{cat.name}</span>
                                {/* Edit Button - visible only if callback provided */}
                                {onEditCategory && (
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            e.nativeEvent.stopImmediatePropagation();
                                            onEditCategory(cat.id);
                                        }}
                                        onMouseDown={(e) => e.stopPropagation()}
                                        className="relative z-10 w-10 h-10 flex items-center justify-center text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors active:scale-95"
                                        title="Edit Category"
                                    >
                                        <Settings size={18} />
                                    </button>
                                )}
                            </div>
                            <div className="text-sm font-medium">
                                <span className={cat.isOver ? 'text-red-500' : 'text-gray-900'}>
                                    ₪{cat.spent.toLocaleString()}
                                </span>
                                <span className="text-gray-400 mx-1">/</span>
                                <span className="text-gray-500">₪{cat.budget?.toLocaleString()}</span>
                            </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-500 ${cat.isOver ? 'bg-red-500' : ''}`}
                                style={{
                                    width: `${cat.percent}%`,
                                    backgroundColor: cat.isOver ? undefined : (cat.color || '#3B82F6')
                                }}
                            ></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
