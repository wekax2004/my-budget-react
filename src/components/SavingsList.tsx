import { useState } from 'react';
import { useData } from '../context/DataContext';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useToast } from '../context/ToastContext';

export const SavingsList = () => {
    const { savings } = useData();
    const { showToast } = useToast();
    const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});

    const handleDeposit = async (id: string, current: number) => {
        const amountStr = prompt("Amount to deposit:");
        if (!amountStr) return;
        const amount = parseFloat(amountStr);
        if (isNaN(amount) || amount <= 0) return;

        setLoadingMap(prev => ({ ...prev, [id]: true }));
        try {
            await updateDoc(doc(db, 'savings', id), {
                current: current + amount
            });
            showToast("Deposit successful! 💰", "success");
        } catch (error) {
            console.error(error);
            showToast("Failed to deposit", "error");
        } finally {
            setLoadingMap(prev => ({ ...prev, [id]: false }));
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this goal?")) return;

        try {
            await deleteDoc(doc(db, 'savings', id));
            showToast("Goal deleted", "success");
        } catch (error) {
            console.error(error);
            showToast("Failed to delete", "error");
        }
    };

    if (savings.length === 0) {
        return (
            <div className="text-center py-6 bg-white rounded-xl border border-dashed border-gray-200">
                <p className="text-sm text-gray-500">No savings goals yet 🐖</p>
            </div>
        );
    }

    return (
        <div className="grid gap-3 sm:grid-cols-2">
            {savings.map(goal => {
                const percent = Math.min((goal.current / goal.target) * 100, 100);

                return (
                    <div key={goal.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 relative group">
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <h3 className="font-bold text-gray-800">{goal.name}</h3>
                                <div className="text-xs text-gray-500">
                                    Target: ₪{goal.target.toLocaleString()}
                                </div>
                            </div>
                            <button
                                onClick={() => handleDelete(goal.id)}
                                className="text-gray-300 hover:text-red-500 transition-colors px-2 -mr-2"
                            >
                                &times;
                            </button>
                        </div>

                        <div className="mb-3">
                            <div className="flex justify-between text-xs mb-1 font-medium">
                                <span className="text-green-600">₪{goal.current.toLocaleString()}</span>
                                <span className="text-gray-400">{Math.round(percent)}%</span>
                            </div>
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-green-500 rounded-full transition-all duration-500"
                                    style={{ width: `${percent}%` }}
                                ></div>
                            </div>
                        </div>

                        <button
                            onClick={() => handleDeposit(goal.id, goal.current)}
                            disabled={loadingMap[goal.id]}
                            className="w-full py-1.5 text-xs font-bold text-green-700 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
                        >
                            {loadingMap[goal.id] ? '...' : '+ Deposit'}
                        </button>
                    </div>
                );
            })}
        </div>
    );
};
