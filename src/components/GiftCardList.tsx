import { useData } from '../context/DataContext';
import { doc, deleteDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useToast } from '../context/ToastContext';

export const GiftCardList = () => {
    const { giftCards } = useData();
    const { showToast } = useToast();

    const handleDelete = async (id: string) => {
        if (!confirm("Delete this card?")) return;

        try {
            await deleteDoc(doc(db, 'giftcards', id));
            showToast("Card deleted", "success");
        } catch (error) {
            console.error(error);
            showToast("Failed to delete", "error");
        }
    };

    if (giftCards.length === 0) {
        return (
            <div className="text-center py-6 bg-white rounded-xl border border-dashed border-gray-200">
                <p className="text-sm text-gray-500">No gift cards 🎁</p>
            </div>
        );
    }

    return (
        <div className="grid gap-3 sm:grid-cols-2">
            {giftCards.map(card => (
                <div key={card.id} className="bg-white p-4 rounded-xl shadow-sm border border-orange-100 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-xl">
                            🎁
                        </div>
                        <div>
                            <div className="font-bold text-gray-800">{card.name}</div>
                            <div className="text-xs text-green-600 font-medium">
                                ₪{card.current.toLocaleString()} available
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={() => handleDelete(card.id)}
                        className="text-gray-300 hover:text-red-500 transition-colors"
                    >
                        &times;
                    </button>
                </div>
            ))}
        </div>
    );
};
