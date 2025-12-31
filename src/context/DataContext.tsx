import React, { createContext, useContext, useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, Timestamp } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from './AuthContext';

export interface Transaction {
    id: string;
    amount: number;
    catId: string;
    note: string;
    date: Timestamp;
    method?: string;
}

export interface Category {
    id: string;
    name: string;
    icon: string;
    type: 'expense' | 'income';
    color?: string;
    budget?: number;
}

export interface Recurring {
    id: string;
    uid: string;
    name: string;
    amount: number;
    catId: string;
    nextDate: string;
    frequency: 'monthly' | 'yearly';
}

export interface SavingsGoal {
    id: string;
    name: string;
    target: number;
    current: number;
}

export interface GiftCard {
    id: string;
    name: string;
    initial: number;
    current: number;
    owner: string;
}

interface DataContextType {
    transactions: Transaction[];
    categories: Category[];
    recurring: Recurring[];
    savings: SavingsGoal[];
    giftCards: GiftCard[];
    loading: boolean;
    getCategoryName: (id: string) => string;
    getCategoryIcon: (id: string) => string;
}

const DataContext = createContext<DataContextType>({
    transactions: [],
    categories: [],
    recurring: [],
    savings: [],
    giftCards: [],
    loading: true,
    getCategoryName: () => '',
    getCategoryIcon: () => '🏷️',
});

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [recurring, setRecurring] = useState<Recurring[]>([]);
    const [savings, setSavings] = useState<SavingsGoal[]>([]);
    const [giftCards, setGiftCards] = useState<GiftCard[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            setTransactions([]);
            setCategories([]);
            setRecurring([]);
            setSavings([]);
            setGiftCards([]);
            setLoading(false);
            return;
        }

        setLoading(true);

        const qTx = query(collection(db, 'transactions'), where('allowedUsers', 'array-contains', user.email));
        const qCat = query(collection(db, 'categories'), where('allowedUsers', 'array-contains', user.email));
        const qRec = query(collection(db, 'recurring'), where('uid', '==', user.uid));
        const qSav = query(collection(db, 'savings'), where('owner', '==', user.email));
        const qGift = query(collection(db, 'giftcards'), where('owner', '==', user.email));

        const unsubTx = onSnapshot(qTx, (snapshot) => {
            const txs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
            // Client-side sort by date desc
            txs.sort((a, b) => b.date.toMillis() - a.date.toMillis());
            setTransactions(txs);
        });

        const unsubCat = onSnapshot(qCat, (snapshot) => {
            setCategories(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category)));
        });

        const unsubRec = onSnapshot(qRec, (snapshot) => {
            setRecurring(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Recurring)));
        });

        const unsubSav = onSnapshot(qSav, (snapshot) => {
            setSavings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SavingsGoal)));
        });

        const unsubGift = onSnapshot(qGift, (snapshot) => {
            setGiftCards(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as GiftCard)));
            setLoading(false);
        });

        return () => {
            unsubTx();
            unsubCat();
            unsubRec();
            unsubSav();
            unsubGift();
        };
    }, [user]);

    // Helpers
    const getCategoryName = (id: string) => categories.find(c => c.id === id)?.name || 'Unknown';
    const getCategoryIcon = (id: string) => categories.find(c => c.id === id)?.icon || '❓';

    return (
        <DataContext.Provider value={{ transactions, categories, recurring, savings, giftCards, loading, getCategoryName, getCategoryIcon }}>
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => useContext(DataContext);
