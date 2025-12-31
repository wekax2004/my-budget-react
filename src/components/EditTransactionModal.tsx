import React, { useState, useEffect } from 'react';
import { deleteDoc, doc, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useData, type Transaction } from '../context/DataContext';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Trash2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';

interface Props {
    transaction: Transaction | null;
    isOpen: boolean;
    onClose: () => void;
}

export const EditTransactionModal: React.FC<Props> = ({ transaction, isOpen, onClose }) => {
    const { categories } = useData();
    const { showToast } = useToast();

    const [amount, setAmount] = useState('');
    const [catId, setCatId] = useState('');
    const [note, setNote] = useState('');
    const [date, setDate] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (transaction && isOpen) {
            setAmount(transaction.amount.toString());
            setCatId(transaction.catId);
            setNote(transaction.note || '');
            const dateObj = transaction.date instanceof Timestamp ? transaction.date.toDate() : new Date(transaction.date);
            setDate(dateObj.toISOString().slice(0, 10)); // YYYY-MM-DD
        }
    }, [transaction, isOpen]);

    if (!isOpen || !transaction) return null;

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await updateDoc(doc(db, 'transactions', transaction.id), {
                amount: parseFloat(amount),
                catId,
                note,
                date: Timestamp.fromDate(new Date(date))
            });
            showToast("Transaction updated!", 'success');
            onClose();
        } catch (error) {
            console.error(error);
            showToast("Failed to update.", 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm("Delete this transaction?")) return;
        setLoading(true);
        try {
            await deleteDoc(doc(db, 'transactions', transaction.id));
            showToast("Transaction deleted.", 'info');
            onClose();
        } catch (error) {
            console.error(error);
            showToast("Failed to delete.", 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4">
            <div className="bg-white w-full max-w-md rounded-t-2xl sm:rounded-2xl p-6 shadow-xl animate-in slide-in-from-bottom-10 fade-in">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-800">Edit Transaction</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                </div>

                <form onSubmit={handleSave} className="space-y-4">
                    <Input
                        label="Amount (₪)"
                        type="number"
                        inputMode="decimal"
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        required
                        className="text-lg font-bold"
                    />

                    <div>
                        <label className="text-xs text-gray-500 font-medium px-1 mb-1 block">Category</label>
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
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="Date"
                            type="date"
                            value={date}
                            onChange={e => setDate(e.target.value)}
                            required
                        />
                        <Input
                            label="Note"
                            value={note}
                            onChange={e => setNote(e.target.value)}
                        />
                    </div>

                    <div className="pt-4 flex gap-3">
                        <button
                            type="button"
                            onClick={handleDelete}
                            disabled={loading}
                            className="p-3 text-red-500 bg-red-50 hover:bg-red-100 rounded-xl transition-colors"
                        >
                            <Trash2 size={24} />
                        </button>
                        <Button type="submit" isLoading={loading} className="flex-1">
                            Save Changes
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};
