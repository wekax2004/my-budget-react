import React, { useState, useEffect } from 'react';
import { addDoc, collection, Timestamp, updateDoc, doc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { AddCategoryModal } from './AddCategoryModal';
import { ScannerModal } from './ScannerModal';
import { Camera } from 'lucide-react';
import { getExchangeRate } from '../services/currency';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    initialCategoryId?: string;
}

export const AddTransactionModal: React.FC<Props> = ({ isOpen, onClose, initialCategoryId }) => {
    const { user } = useAuth();
    const { categories, giftCards, transactions } = useData();
    const [amount, setAmount] = useState('');
    const [currency, setCurrency] = useState('ILS');
    const [estimatedILS, setEstimatedILS] = useState('0');

    const [catId, setCatId] = useState('');
    const [note, setNote] = useState('');
    const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
    const [method, setMethod] = useState('cash');
    const [selectedGiftCardId, setSelectedGiftCardId] = useState('');

    useEffect(() => {
        if (isOpen && initialCategoryId) {
            setCatId(initialCategoryId);
        }
    }, [isOpen, initialCategoryId]);

    const [loading, setLoading] = useState(false);
    const [isCatModalOpen, setIsCatModalOpen] = useState(false);
    const [isScannerOpen, setIsScannerOpen] = useState(false);

    // Currency Effect
    React.useEffect(() => {
        const updateEstimate = async () => {
            if (!amount || currency === 'ILS') {
                setEstimatedILS(amount);
                return;
            }
            try {
                const rate = await getExchangeRate(currency, 'ILS');
                setEstimatedILS((parseFloat(amount) * rate).toFixed(2));
            } catch (err) {
                console.error("Failed to get rate", err);
                // Fallback to simple calculation or keep as is
            }
        };
        updateEstimate();
    }, [amount, currency]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!amount) {
            alert("Please enter an amount");
            return;
        }
        if (!catId) {
            alert("Please select a category");
            return;
        }

        const finalAmount = currency === 'ILS' ? parseFloat(amount) : parseFloat(estimatedILS);

        if (method === 'giftCard' && !selectedGiftCardId) {
            alert("Please select a Gift Card to charge!");
            return;
        }
        if (!user) return;

        setLoading(true);
        try {
            await addDoc(collection(db, 'transactions'), {
                amount: finalAmount,
                catId,
                date: Timestamp.fromDate(new Date(date)),
                note: currency !== 'ILS' ? `${note} (Original: ${currency} ${amount})` : note,
                allowedUsers: [user.email],
                method, // 'cash', 'credit', 'giftCard'
                giftCardId: method === 'giftCard' ? selectedGiftCardId : null,
                currency: 'ILS' // We store everything as ILS
            });

            // If Gift Card, deduct balance (using converted amount)
            if (method === 'giftCard' && selectedGiftCardId) {
                const card = giftCards.find(c => c.id === selectedGiftCardId);
                if (card) {
                    await updateDoc(doc(db, 'giftcards', card.id), {
                        current: card.current - finalAmount
                    });
                }
            }

            onClose();
            setAmount('');
            setNote('');
            setMethod('cash');
            setSelectedGiftCardId('');
            setCurrency('ILS');
        } catch (error) {
            console.error("Error adding document: ", error);
            alert("Failed to save transaction");
        } finally {
            setLoading(false);
        }
    };

    const createDefaults = async () => {
        if (!user) return;
        setLoading(true);
        const defaults = [
            { name: 'Food', icon: '🍔', type: 'expense' },
            { name: 'Transport', icon: '🚗', type: 'expense' },
            { name: 'Shopping', icon: '🛍️', type: 'expense' },
            { name: 'Bills', icon: '🧾', type: 'expense' },
            { name: 'Fun', icon: '🎉', type: 'expense' },
            { name: 'Salary', icon: '💰', type: 'income' },
        ];

        try {
            for (const d of defaults) {
                await addDoc(collection(db, 'categories'), {
                    ...d,
                    allowedUsers: [user.email]
                });
            }
        } catch (e) {
            console.error(e);
            alert("Error creating defaults");
        } finally {
            setLoading(false);
        }
    };

    const handleScanComplete = (scannedAmount: number) => {
        setAmount(scannedAmount.toFixed(2));
        setIsScannerOpen(false);
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4">
            <div className="bg-white w-full max-w-md rounded-t-2xl sm:rounded-2xl p-6 shadow-xl animate-in slide-in-from-bottom-10 fade-in">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-800">New Expenses</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="flex gap-2 items-end">
                        <div className="flex-1 relative">
                            <Input
                                label="Amount"
                                type="number"
                                inputMode="decimal"
                                value={amount}
                                onChange={e => setAmount(e.target.value)}
                                placeholder="0.00"
                                autoFocus
                                required
                                className="text-lg font-bold"
                            />
                            {currency !== 'ILS' && amount && (
                                <div className="absolute right-0 -bottom-5 text-xs text-gray-400">
                                    ≈ ₪{estimatedILS}
                                </div>
                            )}
                        </div>

                        <div className="w-24">
                            <label className="text-xs text-gray-500 font-medium ml-1">Currency</label>
                            <select
                                value={currency}
                                onChange={e => setCurrency(e.target.value)}
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-bold text-sm focus:outline-none"
                            >
                                <option value="ILS">₪ ILS</option>
                                <option value="USD">$ USD</option>
                                <option value="EUR">€ EUR</option>
                            </select>
                        </div>

                        <button
                            type="button"
                            onClick={() => setIsScannerOpen(true)}
                            className="mb-[2px] p-3 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 transition-colors"
                            title="Scan Receipt"
                        >
                            <Camera size={24} />
                        </button>
                    </div>

                    <div>
                        <div className="flex justify-between items-center mb-1 px-1">
                            <label className="text-xs text-gray-500 font-medium">Category</label>
                            <button type="button" onClick={() => setIsCatModalOpen(true)} className="text-xs text-primary font-bold hover:underline">+ New Category</button>
                        </div>

                        {/* Budget Status Display */}
                        {catId && (() => {
                            const cat = categories.find(c => c.id === catId);
                            if (cat && cat.budget) {
                                // Calculate spent for this category this month
                                const currentMonth = new Date().toISOString().slice(0, 7);
                                const spent = transactions
                                    .filter(t => t.catId === cat.id && t.date.toDate().toISOString().startsWith(currentMonth))
                                    .reduce((sum, t) => sum + t.amount, 0);
                                const pct = Math.min((spent / cat.budget) * 100, 100);
                                const isOver = spent > cat.budget;

                                return (
                                    <div className="mb-3 bg-gray-50 rounded-lg p-2 border border-gray-100 flex items-center gap-2">
                                        <div className={`text-xs font-bold ${isOver ? 'text-red-500' : 'text-gray-600'}`}>
                                            Budget: ₪{spent.toLocaleString()} / ₪{cat.budget.toLocaleString()}
                                        </div>
                                        <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full ${isOver ? 'bg-red-500' : 'bg-green-500'}`}
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            }
                            return null;
                        })()}

                        {categories.length === 0 ? (
                            <div className="text-center py-4 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                                <p className="text-xs text-gray-500 mb-2">No categories found</p>
                                <Button type="button" variant="secondary" onClick={createDefaults} isLoading={loading} className="text-xs py-2">
                                    Load Defaults 🪄
                                </Button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-4 gap-2">
                                {categories.map(cat => (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() => setCatId(cat.id)}
                                        className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${catId === cat.id
                                            ? 'border-primary bg-primary/5 text-primary ring-1 ring-primary'
                                            : 'border-gray-200 hover:bg-gray-50 text-gray-600'
                                            }`}
                                    >
                                        <span className="text-xl mb-1">{cat.icon}</span>
                                        <span className="text-[10px] truncate w-full text-center">{cat.name}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="Date"
                            type="date"
                            value={date}
                            onChange={e => setDate(e.target.value)}
                            required
                        />
                        {/* Payment Method Selector */}
                        <div className="flex flex-col gap-1">
                            <label className="text-xs text-gray-500 font-medium ml-1">Payment Method</label>
                            <select
                                value={method}
                                onChange={e => setMethod(e.target.value)}
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm appearance-none"
                            >
                                <option value="cash">💵 Cash</option>
                                <option value="credit">💳 Credit Card</option>
                                <option value="bit">📱 Bit / Paybox</option>
                                <option value="bank">🏦 Bank Transfer</option>
                                <option value="giftCard">🎁 Gift Card</option>
                            </select>
                        </div>
                    </div>

                    {/* Gift Card Selection */}
                    {method === 'giftCard' && (
                        <div className="bg-orange-50 p-3 rounded-xl border border-orange-100">
                            <label className="text-xs text-orange-600 font-bold mb-2 block">Select Card to Charge:</label>

                            {giftCards.length === 0 ? (
                                <div className="text-center py-3">
                                    <p className="text-xs text-gray-600 mb-1">No gift cards found 😢</p>
                                    <p className="text-[10px] text-gray-400">Add one from the Dashboard first.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 gap-2">
                                    {giftCards.map(card => (
                                        <button
                                            key={card.id}
                                            type="button"
                                            onClick={() => setSelectedGiftCardId(card.id)}
                                            className={`p-2 rounded-lg border text-left flex flex-col ${selectedGiftCardId === card.id
                                                ? 'bg-orange-100 border-orange-300 ring-1 ring-orange-300'
                                                : 'bg-white border-orange-100 hover:bg-orange-50'
                                                }`}
                                        >
                                            <span className="text-xs font-bold text-gray-800">{card.name}</span>
                                            <span className="text-[10px] text-gray-500">Bal: ₪{card.current}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    <Input
                        label="Note (Optional)"
                        value={note}
                        onChange={e => setNote(e.target.value)}
                        placeholder="Lunch, Taxi..."
                    />

                    <div className="pt-2">
                        <Button type="submit" isLoading={loading}>
                            Save Expenses
                        </Button>
                    </div>
                </form>
            </div>

            <AddCategoryModal isOpen={isCatModalOpen} onClose={() => setIsCatModalOpen(false)} />
            <ScannerModal
                isOpen={isScannerOpen}
                onClose={() => setIsScannerOpen(false)}
                onScanComplete={handleScanComplete}
            />
        </div>
    );
};
