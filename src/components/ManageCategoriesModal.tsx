import React, { useState } from 'react';
import { deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useData, type Category } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { Button } from './ui/Button';
import { Trash2, Edit2, Save, X } from 'lucide-react';

import { AddCategoryModal } from './AddCategoryModal';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    initialEditId?: string | null;
}

export const ManageCategoriesModal: React.FC<Props> = ({ isOpen, onClose, initialEditId }) => {
    const { categories } = useData();
    const { showToast } = useToast();
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editName, setEditName] = useState('');
    const [editIcon, setEditIcon] = useState('');
    const [editColor, setEditColor] = useState('#3B82F6');
    const [editBudget, setEditBudget] = useState('');
    const [loading, setLoading] = useState(false);
    const [isAddOpen, setIsAddOpen] = useState(false);

    // Effect to auto-start editing if ID is passed
    React.useEffect(() => {
        if (isOpen && initialEditId) {
            const cat = categories.find(c => c.id === initialEditId);
            if (cat) startEdit(cat);
        } else if (!isOpen) {
            // Reset when closed
            setEditingId(null);
        }
    }, [isOpen, initialEditId, categories]);

    if (!isOpen) return null;

    const startEdit = (cat: Category) => {
        setEditingId(cat.id);
        setEditName(cat.name);
        setEditIcon(cat.icon);
        setEditColor(cat.color || '#3B82F6');
        setEditBudget(cat.budget ? cat.budget.toString() : '');
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditName('');
        setEditIcon('');
        setEditColor('');
        setEditBudget('');
    };

    const handleSave = async (id: string) => {
        if (!editName) return;
        setLoading(true);
        try {
            await updateDoc(doc(db, 'categories', id), {
                name: editName,
                icon: editIcon,
                color: editColor,
                budget: editBudget ? parseFloat(editBudget) : 0
            });
            showToast("Category updated", 'success');
            setEditingId(null);
        } catch (error) {
            console.error(error);
            showToast("Failed to update", 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm("Delete this category? Transactions using it might display errors.")) return;
        setLoading(true);
        try {
            await deleteDoc(doc(db, 'categories', id));
            showToast("Category deleted", 'info');
        } catch (error) {
            console.error(error);
            showToast("Failed to delete", 'error');
        } finally {
            setLoading(false);
        }
    };

    const icons = ['🍕', '🚗', '🛍️', '🏥', '🏠', '🎬', '✈️', '🐶', '🎓', '💸', '💡', '🔧', '🍔', '🍺', '🏋️', '📱'];

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white w-full max-w-4xl rounded-2xl p-6 shadow-xl h-[90vh] flex flex-col">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-800">Manage Categories</h2>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setIsAddOpen(true)}
                            className="w-8 h-8 flex items-center justify-center rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors font-bold text-xl"
                            title="Add Category"
                        >
                            +
                        </button>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                    </div>
                </div>

                <div className="overflow-y-auto flex-1 space-y-2 pr-1">
                    {categories.map(cat => (
                        <div key={cat.id} className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 border border-gray-100 rounded-xl bg-gray-50/50">
                            {editingId === cat.id ? (
                                <div className="flex-1 flex flex-col sm:flex-row gap-2 items-start sm:items-center w-full">
                                    <div className="flex items-center gap-2 w-full sm:w-auto">
                                        <div className="relative group">
                                            <button className="w-10 h-10 bg-white rounded-full border flex items-center justify-center text-xl">
                                                {editIcon}
                                            </button>
                                            <div className="absolute top-full left-0 mt-2 bg-white shadow-xl rounded-xl p-2 grid grid-cols-4 gap-1 z-10 w-48 border hidden group-hover:grid hover:grid">
                                                {icons.map(ic => (
                                                    <button type="button" key={ic} onClick={() => setEditIcon(ic)} className="p-2 hover:bg-gray-100 rounded text-lg">{ic}</button>
                                                ))}
                                            </div>
                                        </div>

                                        <input
                                            type="color"
                                            value={editColor}
                                            onChange={(e) => setEditColor(e.target.value)}
                                            className="w-10 h-10 p-1 rounded cursor-pointer border sm:hidden block"
                                            title="Category Color"
                                        />
                                    </div>

                                    <input
                                        value={editName}
                                        onChange={e => setEditName(e.target.value)}
                                        className="flex-1 p-2 text-sm border rounded-lg w-full sm:w-auto"
                                        autoFocus
                                        placeholder="Name"
                                    />

                                    <div className="flex gap-2 w-full sm:w-auto">
                                        <input
                                            type="color"
                                            value={editColor}
                                            onChange={(e) => setEditColor(e.target.value)}
                                            className="w-10 h-10 p-1 rounded cursor-pointer border hidden sm:block"
                                            title="Category Color"
                                        />
                                        <input
                                            type="number"
                                            value={editBudget}
                                            onChange={(e) => setEditBudget(e.target.value)}
                                            className="flex-1 sm:w-24 p-2 text-sm border rounded-lg"
                                            placeholder="Budget"
                                            title="Monthly Budget"
                                        />
                                    </div>

                                    <div className="flex gap-2 w-full sm:w-auto justify-end sm:justify-start">
                                        <button onClick={() => handleSave(cat.id)} disabled={loading} className="p-2 text-green-600 hover:bg-green-50 rounded-lg">
                                            <Save size={18} />
                                        </button>
                                        <button onClick={cancelEdit} disabled={loading} className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg">
                                            <X size={18} />
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-center gap-3 w-full">
                                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-xl shadow-sm border border-gray-100 relative">
                                        {cat.icon}
                                        {cat.color && <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white" style={{ backgroundColor: cat.color }}></div>}
                                    </div>
                                    <div className="flex-1 font-medium text-gray-700">{cat.name}</div>
                                    <button onClick={() => startEdit(cat)} className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                                        <Edit2 size={16} />
                                    </button>
                                    <button onClick={() => handleDelete(cat.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                        <Trash2 size={16} />
                                    </button>
                                </>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            <AddCategoryModal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} />
        </div >
    );
};
