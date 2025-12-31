import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { Search, X } from 'lucide-react';
import { EditTransactionModal } from './EditTransactionModal';
import { type Transaction } from '../context/DataContext';

export const TransactionList = ({ limit }: { limit?: number }) => {
    const { transactions, categories, loading, getCategoryName, getCategoryIcon } = useData();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCatId, setSelectedCatId] = useState<string | null>(null);
    const [editingTx, setEditingTx] = useState<Transaction | null>(null);

    const filteredTransactions = useMemo(() => {
        let filtered = transactions;

        // Only apply filters if NOT in limit mode (full view)
        if (!limit) {
            filtered = transactions.filter(tx => {
                const matchesSearch = searchQuery === '' ||
                    (tx.note || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                    getCategoryName(tx.catId).toLowerCase().includes(searchQuery.toLowerCase());

                const matchesCategory = selectedCatId === null || tx.catId === selectedCatId;

                return matchesSearch && matchesCategory;
            });
        }

        if (limit) {
            return filtered.slice(0, limit); // Assume transactions are already sorted by date desc in context
        }
        return filtered;
    }, [transactions, searchQuery, selectedCatId, getCategoryName, limit]);

    if (loading) return <div className="text-center p-10 text-gray-500">Loading data...</div>;

    return (
        <div className="space-y-4">
            {/* Search & Filter Header - Only show if NO limit (Full View) */}
            {!limit && (
                <div className="sticky top-0 bg-gray-50 z-10 pb-2 space-y-3">

                    {/* Search Bar */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            placeholder="Search transactions..."
                            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-shadow"
                        />
                        {searchQuery && (
                            <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    {/* Category Chips */}
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                        <button
                            onClick={() => setSelectedCatId(null)}
                            className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${selectedCatId === null
                                ? 'bg-black text-white'
                                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            All
                        </button>
                        {categories.map(cat => (
                            <button
                                key={cat.id}
                                onClick={() => setSelectedCatId(selectedCatId === cat.id ? null : cat.id)}
                                className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap flex items-center gap-1 transition-colors ${selectedCatId === cat.id
                                    ? 'bg-primary text-white border border-primary'
                                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'
                                    }`}
                            >
                                <span>{cat.icon}</span>
                                <span>{cat.name}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* List */}
            {filteredTransactions.length === 0 ? (
                <div className="text-center p-10 bg-white rounded-xl shadow-sm border border-dashed border-gray-200 mt-4">
                    <div className="text-4xl mb-2 opacity-50">🔍</div>
                    <div className="text-gray-500 font-medium">No results found</div>
                    <p className="text-xs text-gray-400 mt-1">Try adjusting your filters</p>
                </div>
            ) : (
                <div className="space-y-3 pb-20">
                    {filteredTransactions.map(tx => {
                        const date = tx.date.toDate();
                        const dateStr = date.toLocaleDateString('he-IL', { day: '2-digit', month: '2-digit' });

                        // Find category to determine type (income/expense)
                        const cat = categories.find(c => c.id === tx.catId);
                        const isIncome = cat?.type === 'income';

                        const getMethodIcon = (method?: string) => {
                            switch (method) {
                                case 'credit': return '💳';
                                case 'bit': return '📱';
                                case 'bank': return '🏦';
                                case 'giftCard': return '🎁';
                                case 'cash': return '💵';
                                default: return null;
                            }
                        };
                        const methodIcon = getMethodIcon(tx.method);

                        return (
                            <div
                                key={tx.id}
                                onClick={() => setEditingTx(tx)}
                                className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-all cursor-pointer active:scale-[0.98] group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-lg">
                                        {getCategoryIcon(tx.catId)}
                                    </div>
                                    <div className="text-right">
                                        <div className="font-semibold text-gray-900">{getCategoryName(tx.catId)}</div>
                                        <div className="text-xs text-gray-500 transition-all flex items-center gap-1">
                                            {methodIcon && <span title={tx.method}>{methodIcon}</span>}
                                            {/* Highlight match if searching */}
                                            {searchQuery && tx.note?.toLowerCase().includes(searchQuery.toLowerCase()) ? (
                                                <span className="bg-yellow-100 text-gray-800 px-1 rounded">{tx.note}</span>
                                            ) : (
                                                tx.note || dateStr
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="text-left">
                                    <div className={`font-bold ${isIncome ? 'text-green-600' : 'text-gray-900'}`}>
                                        {isIncome ? '+' : ''}₪{tx.amount.toLocaleString()}
                                    </div>
                                    <div className="flex items-center justify-end gap-1 text-[10px] text-gray-400">
                                        <span>{dateStr}</span>
                                        {!limit && <span className="opacity-0 group-hover:opacity-100 transition-opacity text-primary">✏️</span>}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}


            <EditTransactionModal
                isOpen={!!editingTx}
                transaction={editingTx}
                onClose={() => setEditingTx(null)}
            />
        </div>
    );
};
