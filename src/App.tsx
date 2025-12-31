import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider, useData } from './context/DataContext';
import { ToastProvider } from './context/ToastContext';
import Login from './pages/Login';
import Insights from './pages/Insights';
import Calendar from './pages/Calendar';
import { TransactionList } from './components/TransactionList';
import { AddTransactionModal } from './components/AddTransactionModal';
import { SubscriptionList } from './components/SubscriptionList';
import { AddSubscriptionModal } from './components/AddSubscriptionModal';
import { SettingsModal } from './components/SettingsModal';
import { BottomNav } from './components/BottomNav';
import { useState, useEffect } from 'react';
import { requestNotificationPermission, checkBudgetAlerts, checkBillReminders } from './services/notifications';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  return <>{children}</>;
};

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  if (user) return <Navigate to="/" />;
  return <>{children}</>;
};

function Shell() {
  const { user } = useAuth();
  const { transactions, categories, recurring } = useData();
  const location = useLocation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCatForModal, setSelectedCatForModal] = useState<string | undefined>(undefined);
  const [isSubModalOpen, setIsSubModalOpen] = useState(false);
  const [isSavModalOpen, setIsSavModalOpen] = useState(false);
  const [isGiftModalOpen, setIsGiftModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Category Management State (Lifted)
  const [manageCatsOpen, setManageCatsOpen] = useState(false);
  const [editCatId, setEditCatId] = useState<string | null>(null);
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Checks on load
  useEffect(() => {
    if (user && categories.length > 0) {
      const initNotifications = async () => {
        const granted = await requestNotificationPermission();
        if (granted) {
          checkBudgetAlerts(categories, transactions);
          checkBillReminders(recurring);
        }
      };
      initNotifications();
    }
  }, [user, categories, transactions, recurring]);

  // Don't show shell on login
  if (location.pathname === '/login') return <Login />;

  return (
    <div className="bg-gray-50 min-h-screen">
      <Routes>
        <Route path="/" element={
          <Dashboard
            user={user}
            transactions={transactions}
            categories={categories}
            onOpenSub={() => setIsSubModalOpen(true)}
            onOpenSav={() => setIsSavModalOpen(true)}
            onOpenGift={() => setIsGiftModalOpen(true)}
            onOpenTx={(catId: string) => {
              setSelectedCatForModal(catId);
              setIsModalOpen(true);
            }}
            onEditCategory={(catId: string) => {
              setEditCatId(catId);
              setManageCatsOpen(true);
            }}
          />
        } />
        <Route path="/insights" element={<Insights />} />
        <Route path="/calendar" element={<Calendar />} />
      </Routes>

      {/* Global Elements */}
      <BottomNav onSettingsClick={() => setIsSettingsOpen(true)} />

      {/* FAB - Menu on Home */}
      {location.pathname === '/' && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-3">

          {/* Secondary Actions (Visible when menu open) */}
          {isMenuOpen && (
            <div className="flex flex-col gap-3 animate-in slide-in-from-bottom-4 fade-in duration-200 mb-2">
              <button
                onClick={() => {
                  setIsCatModalOpen(true);
                  setIsMenuOpen(false);
                }}
                className="bg-white text-gray-800 px-6 py-3 rounded-full shadow-lg font-bold flex items-center gap-2 border border-blue-100 hover:bg-blue-50 active:scale-95 transition-all"
              >
                <span className="text-xl">🏷️</span> New Category
              </button>
            </div>
          )}

          {/* Main FAB */}
          <button
            onClick={() => {
              if (isMenuOpen) {
                // If open, this button acts as "Add Transaction"
                setIsModalOpen(true);
                setIsMenuOpen(false);
              } else {
                // Open menu
                setIsMenuOpen(true);
              }
            }}
            // If menu is open, this button becomes "Add Transaction" specifically, or we can have a separate close.
            // Let's try: Main Click -> Open Menu. Menu has "Transaction" and "Category".
            // Actually, typical FAB pattern:
            // Tap -> Toggle Menu
            // Menu Items: Transaction, Category
            // BUT user says "make the cration of the caregoy from the pluse"
            // Maybe Main Button is still Transaction, but Long Press? No, web.
            // Let's do: Tap -> Show 2 Bubbles: "Expense", "Category".
            className={`w-16 h-16 rounded-full shadow-2xl flex items-center justify-center text-3xl hover:scale-105 active:scale-95 transition-all border-4 border-gray-50 ${isMenuOpen ? 'bg-gray-800 text-white rotate-45' : 'bg-black text-white'}`}
          >
            +
          </button>

          {/* Helper: if menu is open, clicking 'Transaction' is the main action usually. 
             Let's refine: 
             State 1 (Closed): Big Black Plus.
             State 2 (Open): Big Black Plus (Rotated X).
                             Above it: "New Category" button.
                             Above that: "New Transaction" button.
             Actually, let's keep it simple.
             If IsMenuOpen:
                Show "New Category" Button above.
                Show "New Expense" Button above.
                Main Button becomes "Close" (X).
          */}

          {isMenuOpen && (
            <div className="absolute bottom-20 flex flex-col gap-3 items-center w-max">
              <button
                onClick={() => {
                  setIsCatModalOpen(true);
                  setIsMenuOpen(false);
                }}
                className="bg-white text-gray-700 px-5 py-3 rounded-2xl shadow-xl font-bold flex items-center gap-3 border border-gray-100 hover:bg-gray-50 active:scale-95 transition-all whitespace-nowrap"
              >
                <span className="text-xl">🏷️</span> New Category
              </button>

              <button
                onClick={() => {
                  setIsModalOpen(true);
                  setIsMenuOpen(false);
                }}
                className="bg-primary text-white px-5 py-3 rounded-2xl shadow-xl font-bold flex items-center gap-3 border border-primary hover:brightness-110 active:scale-95 transition-all whitespace-nowrap"
              >
                <span className="text-xl">💸</span> New Transaction
              </button>
            </div>
          )}

        </div>
      )}

      {/* Overlay to close menu */}
      {isMenuOpen && (
        <div className="fixed inset-0 bg-black/20 z-30 backdrop-blur-[1px]" onClick={() => setIsMenuOpen(false)}></div>
      )}

      <AddTransactionModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedCatForModal(undefined);
        }}
        initialCategoryId={selectedCatForModal}
      />
      <AddSubscriptionModal isOpen={isSubModalOpen} onClose={() => setIsSubModalOpen(false)} />
      <AddSavingsModal isOpen={isSavModalOpen} onClose={() => setIsSavModalOpen(false)} />
      <AddGiftCardModal isOpen={isGiftModalOpen} onClose={() => setIsGiftModalOpen(false)} />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onManageCategories={() => setManageCatsOpen(true)} // Pass handler
      />

      {/* Lifted Category Managers */}
      <ManageCategoriesModal
        isOpen={manageCatsOpen}
        onClose={() => {
          setManageCatsOpen(false);
          setEditCatId(null);
        }}
        initialEditId={editCatId} // Pass the ID to edit
      />
      <AddCategoryModal isOpen={isCatModalOpen} onClose={() => setIsCatModalOpen(false)} />
    </div>
  );
}

import { SavingsList } from './components/SavingsList';
import { AddSavingsModal } from './components/AddSavingsModal';
import { GiftCardList } from './components/GiftCardList';
import { AddGiftCardModal } from './components/AddGiftCardModal';
import { BudgetProgress } from './components/BudgetProgress';
import { ManageCategoriesModal } from './components/ManageCategoriesModal';
import { AddCategoryModal } from './components/AddCategoryModal';

// Extracted Dashboard to simplify Shell
const Dashboard = ({
  user,
  transactions,
  categories,
  onOpenSub,
  onOpenSav,
  onOpenGift,
  onOpenTx, // New callback for clicking budgets
  onEditCategory // New callback for clicking gear
}: any) => {
  // 1. Calculate All-Time stats (for Cash Balance)
  const { expense, balance } = transactions.reduce((acc: any, tx: any) => {
    const cat = categories.find((c: any) => c.id === tx.catId);
    const type = cat?.type || 'expense';

    if (type === 'income') {
      acc.balance += tx.amount;
    } else {
      acc.expense += tx.amount;
      acc.balance -= tx.amount;
    }
    return acc;
  }, { expense: 0, balance: 0 });

  // 2. Calculate Monthly Budget Stats
  const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
  const totalBudget = categories.reduce((sum: number, cat: any) => sum + (cat.budget || 0), 0);

  const monthlySpent = transactions
    .filter((tx: any) => {
      const cat = categories.find((c: any) => c.id === tx.catId);
      return (cat?.type !== 'income') && tx.date.toDate().toISOString().startsWith(currentMonth);
    })
    .reduce((acc: number, tx: any) => acc + tx.amount, 0);

  const leftToSpend = totalBudget - monthlySpent;
  const hasBudget = totalBudget > 0;

  return (
    <div className="pb-24">
      <header className="bg-primary text-white p-6 rounded-b-[30px] shadow-lg mb-6 sticky top-0 z-10 transition-all">
        <div className="mb-4">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-xl font-bold opacity-90">Hello, {user?.email?.split('@')[0]} 👋</h1>
              <div className="text-xs text-white/60">Balance: ₪{balance.toLocaleString()}</div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-6">
            <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-sm border border-white/10 text-center">
              <p className="text-[10px] text-blue-200 font-medium mb-1">Total Budget</p>
              <div className="text-lg font-bold text-white">
                {hasBudget ? `₪${totalBudget.toLocaleString()}` : '—'}
              </div>
            </div>

            <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-sm border border-white/10 text-center">
              <p className="text-[10px] text-red-100 font-medium mb-1">Spent</p>
              <div className="text-lg font-bold text-white">
                ₪{(hasBudget ? monthlySpent : expense).toLocaleString()}
              </div>
            </div>

            <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-sm border border-white/10 text-center">
              <p className="text-[10px] text-green-200 font-medium mb-1">Left</p>
              <div className={`text-lg font-bold ${leftToSpend < 0 ? 'text-red-300' : 'text-white'}`}>
                {hasBudget ? `₪${leftToSpend.toLocaleString()}` : '—'}
              </div>
            </div>
          </div>

          {!hasBudget && (
            <div className="text-center text-xs text-white/60 mb-2">
              Set budgets in "Manage Categories" to see limits here.
            </div>
          )}
        </div>
      </header>

      <div className="px-4 space-y-6">

        {/* 1. Critical Budgets */}
        {hasBudget && (
          <section>
            <div className="flex items-center justify-between mb-2 px-1">
              <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Top Budgets</h2>
              <button onClick={() => { }} className="text-xs text-primary font-medium">See All</button>
            </div>
            {/* Only show top 2 most critical budgets */}
            <BudgetProgress
              limit={2}
              onCategoryClick={(catId) => onOpenTx(catId)}
              onEditCategory={(catId) => onEditCategory(catId)}
            />
          </section>
        )}

        {/* 2. Quick Actions / Wallet (Horizontal Scroll) */}
        <section>
          <h2 className="text-sm font-bold text-gray-800 mb-3 px-1 uppercase tracking-wider">My Wallet</h2>
          <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide">

            {/* Savings Goal Card (Mini) */}
            <div className="min-w-[160px] bg-white p-3 rounded-2xl border border-gray-100 shadow-sm relative">
              <div className="flex justify-between items-start mb-6">
                <span className="text-2xl">🎯</span>
                <button onClick={onOpenSav} className="bg-gray-100 p-1.5 rounded-lg hover:bg-gray-200 transition-colors">
                  <span className="text-xs font-bold">+</span>
                </button>
              </div>
              <div className="font-bold text-gray-800 text-sm">Savings Goals</div>
              <div className="text-xs text-gray-400 mt-1">Tap to view</div>
              <SavingsList />
            </div>

            {/* Gift Cards Card (Mini) */}
            <div className="min-w-[160px] bg-white p-3 rounded-2xl border border-gray-100 shadow-sm relative">
              <div className="flex justify-between items-start mb-6">
                <span className="text-2xl">🎁</span>
                <button onClick={onOpenGift} className="bg-gray-100 p-1.5 rounded-lg hover:bg-gray-200 transition-colors">
                  <span className="text-xs font-bold">+</span>
                </button>
              </div>
              <div className="font-bold text-gray-800 text-sm">Gift Cards</div>
              <div className="text-xs text-gray-400 mt-1">Tap to view</div>
              {/* We hide the full list here, just show a summary or the list itself if it's small.
                         For now, let's keep the list but maybe we need a 'mini' mode for it too.
                         Actually, let's just render it. It might be tall, but in a horizontal scroll it's okay-ish.
                         Better: Just a shortcut to manage them? No, user wants to see them.
                     */}
              <GiftCardList />
            </div>

            {/* Subscriptions Card (Mini) */}
            <div className="min-w-[160px] bg-white p-3 rounded-2xl border border-gray-100 shadow-sm relative">
              <div className="flex justify-between items-start mb-6">
                <span className="text-2xl">📅</span>
                <button onClick={onOpenSub} className="bg-gray-100 p-1.5 rounded-lg hover:bg-gray-200 transition-colors">
                  <span className="text-xs font-bold">+</span>
                </button>
              </div>
              <div className="font-bold text-gray-800 text-sm">Subscriptions</div>
              <div className="text-xs text-gray-400 mt-1">Tap to view</div>
              <SubscriptionList />
            </div>

          </div>
        </section>

        {/* 3. Recent Transactions */}
        <section>
          <h2 className="text-lg font-bold text-gray-800 mb-3 px-1 flex justify-between items-center">
            <span>Recent Activity</span>
            <button className="text-xs text-primary font-medium">View All</button>
          </h2>
          <TransactionList limit={5} />
        </section>
      </div>
    </div >
  );
};

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <DataProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
              <Route path="/*" element={<ProtectedRoute><Shell /></ProtectedRoute>} />
            </Routes>
          </BrowserRouter>
        </DataProvider>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
