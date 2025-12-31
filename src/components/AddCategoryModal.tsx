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

export const AddCategoryModal: React.FC<Props> = ({ isOpen, onClose }) => {
    const { user } = useAuth();
    const [name, setName] = useState('');
    const [icon, setIcon] = useState('🏷️');
    const [color, setColor] = useState('#3B82F6');
    const [budget, setBudget] = useState('');
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !name) return;

        setLoading(true);
        try {
            await addDoc(collection(db, 'categories'), {
                name,
                icon,
                type: 'expense',
                color,
                budget: budget ? parseFloat(budget) : 0,
                allowedUsers: [user.email]
            });
            onClose();
            setName('');
            setIcon('🏷️');
            setColor('#3B82F6');
            setBudget('');
        } catch (error) {
            console.error("Error adding category: ", error);
            alert("Failed to save");
        } finally {
            setLoading(false);
        }
    };

    const icons = ['🍕', '🚗', '🛍️', '🏥', '🏠', '🎬', '✈️', '🐶', '🎓', '💸', '💡', '🔧'];

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-800">New Category</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Category Name"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder="e.g. Sushi"
                        autoFocus
                        required
                    />

                    <div>
                        <label className="block text-xs text-gray-500 mb-1 font-medium px-1">Choose Icon</label>
                        <div className="grid grid-cols-6 gap-2">
                            {icons.map(ic => (
                                <button
                                    key={ic}
                                    type="button"
                                    onClick={() => setIcon(ic)}
                                    className={`text-2xl p-2 rounded-xl transition ${icon === ic ? 'bg-primary/10 ring-1 ring-primary' : 'hover:bg-gray-100'}`}
                                >
                                    {ic}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="pt-2">
                        <Button type="submit" isLoading={loading}>
                            Create Category
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};
