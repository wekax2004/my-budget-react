import React, { useState } from 'react';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/Button';
import { Input } from './ui/Input';

interface Props {
    isOpen: boolean;
    onClose: () => void;
}

export const AddSubscriptionModal: React.FC<Props> = ({ isOpen, onClose }) => {
    const { user } = useAuth();
    const [name, setName] = useState('');
    const [amount, setAmount] = useState('');
    const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !amount || !name) return;

        setLoading(true);
        try {
            await addDoc(collection(db, 'recurring'), {
                name,
                amount: parseFloat(amount),
                catId: 'fixed', // Default for now, or we can let them pick
                nextDate: date,
                frequency: 'monthly',
                uid: user.uid
            });
            onClose();
            setName('');
            setAmount('');
        } catch (error) {
            console.error("Error adding subscription: ", error);
            alert("Failed to save");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-800">New Subscription</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Service Name"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder="Netflix, Spotify..."
                        autoFocus
                        required
                    />

                    <Input
                        label="Monthly Cost (₪)"
                        type="number"
                        inputMode="decimal"
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        placeholder="0.00"
                        required
                    />

                    <Input
                        label="First Payment Date"
                        type="date"
                        value={date}
                        onChange={e => setDate(e.target.value)}
                        required
                    />

                    <div className="pt-2">
                        <Button type="submit" isLoading={loading}>
                            Add Subscription
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};
