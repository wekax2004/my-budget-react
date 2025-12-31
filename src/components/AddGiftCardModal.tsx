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

export const AddGiftCardModal: React.FC<Props> = ({ isOpen, onClose }) => {
    const { user } = useAuth();
    const [name, setName] = useState('');
    const [initial, setInitial] = useState('');
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !name || !initial) return;

        setLoading(true);
        try {
            await addDoc(collection(db, 'giftcards'), {
                owner: user.email,
                name,
                initial: parseFloat(initial),
                current: parseFloat(initial)
            });
            onClose();
            setName('');
            setInitial('');
        } catch (error) {
            console.error("Error adding gift card: ", error);
            alert("Failed to save");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-xl animate-in fade-in zoom-in-95">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-800">New Gift Card 🎁</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Card Name"
                        placeholder="e.g., BuyMe, Dream Card"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        autoFocus
                        required
                    />
                    <Input
                        label="Initial Balance (₪)"
                        type="number"
                        placeholder="0.00"
                        value={initial}
                        onChange={e => setInitial(e.target.value)}
                        required
                    />

                    <div className="pt-2">
                        <Button type="submit" isLoading={loading}>
                            Add Card
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};
