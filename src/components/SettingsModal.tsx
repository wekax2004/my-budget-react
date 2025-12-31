import React, { useState } from 'react';
import { collection, getDocs, writeBatch, query, where, arrayUnion } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button } from './ui/Button';
import { convertArrayToCSV, downloadCSV } from '../utils/csv';
import { Timestamp } from 'firebase/firestore';
import { generateMonthlyReport } from '../services/reports';
import { useData } from '../context/DataContext';


interface Props {
    isOpen: boolean;
    onClose: () => void;
    onManageCategories: () => void;
}

export const SettingsModal: React.FC<Props> = ({ isOpen, onClose, onManageCategories }) => {
    const { user } = useAuth();
    const { categories, transactions } = useData();
    const { showToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [partnerEmail, setPartnerEmail] = useState(localStorage.getItem('partnerEmail') || '');

    if (!isOpen) return null;

    const handleExport = async () => {
        if (!user) return;
        setLoading(true);
        try {
            // Fetch ALL transactions for export (context only has recent 50)
            const q = query(collection(db, 'transactions'), where('allowedUsers', 'array-contains', user.email));
            const snapshot = await getDocs(q);

            // Map to cleaner format
            const exportData = snapshot.docs.map(doc => {
                const data = doc.data();
                const dateObj = data.date instanceof Timestamp ? data.date.toDate() : new Date(data.date);
                return {
                    date: dateObj.toISOString().slice(0, 10),
                    category: 'Category', // We'd need to map IDs to names, but for now this is raw
                    amount: data.amount,
                    note: data.note || '',
                    method: data.method
                };
            });

            const csv = convertArrayToCSV(exportData);
            downloadCSV(csv, `budget_export_${new Date().toISOString().slice(0, 10)}.csv`);

        } catch (error) {
            console.error("Export failed", error);
            showToast("Failed to export data", 'error');
        } finally {
            setLoading(false);
        }
    };

    const clearAllData = async () => {
        if (!user) return;
        if (!window.confirm("ARE YOU SURE? This will delete ALL your transactions. This cannot be undone.")) return;

        setLoading(true);
        try {
            const q = query(collection(db, 'transactions'), where('allowedUsers', 'array-contains', user.email));
            const snapshot = await getDocs(q);

            const batch = writeBatch(db);
            snapshot.docs.forEach((doc) => {
                batch.delete(doc.ref);
            });

            await batch.commit();
            showToast("All transactions deleted.", 'success');
            onClose();
            window.location.reload(); // Refresh to clear local state if needed
        } catch (error) {
            console.error("Error clearing data:", error);
            showToast("Failed to delete data.", 'error');
        } finally {
            setLoading(false);
        }
    };


    const handleInvitePartner = async () => {
        if (!user || !partnerEmail.includes('@')) {
            showToast("Please enter a valid email.", 'error');
            return;
        }
        setLoading(true);
        try {
            // 1. Save locally
            localStorage.setItem('partnerEmail', partnerEmail);

            // 2. Find MY categories
            const q = query(collection(db, "categories"), where("uid", "==", user.uid));
            const snapshot = await getDocs(q);

            if (snapshot.empty) {
                showToast("No categories found to share.", 'info');
                setLoading(false);
                return;
            }

            // 3. Batch Update
            const batch = writeBatch(db);
            snapshot.docs.forEach((d) => {
                batch.update(d.ref, { allowedUsers: arrayUnion(partnerEmail) });
            });

            await batch.commit();
            showToast(`Invitation sent to ${partnerEmail}!`, 'success');
            onClose();
        } catch (error: any) {
            console.error("Sharing failed:", error);
            showToast("Failed to share: " + error.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-800">Settings</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                </div>

                <div className="space-y-6">
                    <div className="bg-gray-50 p-4 rounded-xl">
                        <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Account</div>
                        <div className="text-sm font-medium text-gray-700">{user?.email}</div>
                        <div className="text-xs text-gray-500">User ID: {user?.uid.slice(0, 6)}...</div>
                    </div>

                    <div className="border-t pt-4">
                        <div className="text-xs font-bold text-blue-500 uppercase tracking-wider mb-2">Partner Sharing 🤝</div>
                        <p className="text-xs text-gray-500 mb-3">
                            Share all your categories with a partner.
                        </p>
                        <div className="flex gap-2">
                            <input
                                type="email"
                                placeholder="partner@email.com"
                                className="flex-1 p-2 border rounded-lg text-sm"
                                value={partnerEmail}
                                onChange={(e) => setPartnerEmail(e.target.value)}
                            />
                            <Button size="sm" onClick={handleInvitePartner} isLoading={loading}>
                                Invite
                            </Button>
                        </div>
                    </div>

                    <div className="border-t pt-4">
                        <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Data</div>
                        <div className="flex gap-2 flex-col">
                            <Button variant="secondary" onClick={onManageCategories}>
                                🏷️ Manage Categories
                            </Button>
                            <Button variant="secondary" onClick={handleExport} isLoading={loading}>
                                📥 Export to CSV
                            </Button>
                            <Button variant="secondary" onClick={() => generateMonthlyReport(transactions, categories, new Date().toISOString().slice(0, 7))}>
                                📄 Download Monthly Report
                            </Button>
                        </div>
                    </div>

                    <div className="border-t pt-4">
                        <div className="text-xs font-bold text-red-500 uppercase tracking-wider mb-2">Danger Zone</div>
                        <p className="text-xs text-gray-500 mb-3">
                            Use this to reset your account for testing.
                        </p>
                        <Button variant="danger" onClick={clearAllData} isLoading={loading}>
                            🗑️ Delete All Transactions
                        </Button>
                    </div>

                    <div className="text-center space-y-2">
                        <button onClick={() => window.location.reload()} className="text-sm text-gray-400 underline">Logout</button>
                        <div className="text-[10px] text-gray-300">v1.2.0</div>
                    </div>
                </div>
            </div>
        </div>
    );
};
