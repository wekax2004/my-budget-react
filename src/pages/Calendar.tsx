import { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export default function Calendar() {
    const { transactions, recurring } = useData();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDay, setSelectedDay] = useState<{ date: Date; data: any } | null>(null);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay(); // 0 = Sunday

    const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

    const changeMonth = (offset: number) => {
        setCurrentDate(new Date(year, month + offset, 1));
    };

    // Map data to days
    const daysMap = useMemo(() => {
        const map: Record<number, { expenses: any[]; income: number; recurring: any[] }> = {};

        // 1. Transactions
        transactions.forEach(t => {
            const tDate = t.date.toDate();
            if (tDate.getFullYear() === year && tDate.getMonth() === month) {
                const day = tDate.getDate();
                if (!map[day]) map[day] = { expenses: [], income: 0, recurring: [] };
                map[day].expenses.push(t);
            }
        });

        // 2. Recurring
        recurring.forEach(r => {
            if (r.nextDate) {
                const [rY, rM, rD] = r.nextDate.split('-').map(Number);
                if (rY === year && rM === month + 1) {
                    if (!map[rD]) map[rD] = { expenses: [], income: 0, recurring: [] };
                    map[rD].recurring.push(r);
                }
            }
        });

        return map;
    }, [transactions, recurring, year, month]);

    // Grid Generation
    const blanks = Array.from({ length: firstDay }, (_, i) => <div key={`blank-${i}`} className="h-24 bg-gray-50/50 border border-gray-100/50" />);
    const days = Array.from({ length: daysInMonth }, (_, i) => {
        const day = i + 1;
        const data = daysMap[day] || { expenses: [], income: 0, recurring: [] };
        const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();
        const totalExpense = data.expenses.reduce((s: number, t: any) => s + t.amount, 0);

        return (
            <div
                key={`day-${day}`}
                onClick={() => setSelectedDay({ date: new Date(year, month, day), data })}
                className={`h-24 border border-gray-100 p-1 flex flex-col items-center relative transition-colors cursor-pointer hover:bg-gray-50 active:scale-95 duration-100 ${isToday ? 'bg-blue-50/50' : 'bg-white'}`}
            >
                <span className={`text-xs font-semibold ${isToday ? 'bg-blue-500 text-white w-6 h-6 flex items-center justify-center rounded-full' : 'text-gray-500'}`}>
                    {day}
                </span>

                {/* Indicators */}
                <div className="flex gap-1 mt-auto mb-1 flex-wrap justify-center max-w-full overflow-hidden px-1">
                    {data.expenses.length > 0 && (
                        <div className="w-1.5 h-1.5 rounded-full bg-red-400" title={`Expenses: ₪${totalExpense}`} />
                    )}
                    {data.recurring.length > 0 && (
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-400" title="Recurring Bill" />
                    )}
                </div>

                {data.expenses.length > 0 && (
                    <span className="text-[10px] text-gray-400 font-medium">-₪{Math.round(totalExpense)}</span>
                )}
            </div>
        );
    });

    return (
        <div className="pb-24 pt-4 px-4 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <button onClick={() => changeMonth(-1)} className="p-2 bg-white rounded-full shadow-sm hover:bg-gray-50">
                    <ChevronLeft size={20} />
                </button>
                <h2 className="text-xl font-bold text-gray-800 capitalize">{monthName}</h2>
                <button onClick={() => changeMonth(1)} className="p-2 bg-white rounded-full shadow-sm hover:bg-gray-50">
                    <ChevronRight size={20} />
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                {/* Header */}
                <div className="grid grid-cols-7 bg-gray-50 border-b border-gray-200">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                        <div key={`${d}-${i}`} className="py-2 text-center text-xs font-bold text-gray-400">{d}</div>
                    ))}
                </div>

                {/* Body */}
                <div className="grid grid-cols-7">
                    {blanks}
                    {days}
                </div>
            </div>

            <div className="mt-4 flex gap-4 justify-center text-xs text-gray-500">
                <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-red-400" /> Expense
                </div>
                <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-blue-400" /> Bill
                </div>
            </div>

            {/* Day Details Modal */}
            {selectedDay && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
                    <div className="bg-white w-full max-w-sm rounded-t-3xl sm:rounded-2xl p-6 shadow-2xl animate-in slide-in-from-bottom-10 sm:slide-in-from-bottom-5 duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-gray-800">
                                {selectedDay.date.toLocaleDateString('default', { weekday: 'long', day: 'numeric' })}
                            </h3>
                            <button onClick={() => setSelectedDay(null)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
                                <X size={20} className="text-gray-500" />
                            </button>
                        </div>

                        <div className="space-y-4 max-h-[60vh] overflow-y-auto">
                            {selectedDay.data.expenses.length === 0 && selectedDay.data.recurring.length === 0 && (
                                <div className="text-center py-10 text-gray-400">
                                    No activity on this day.
                                </div>
                            )}

                            {selectedDay.data.recurring.length > 0 && (
                                <div>
                                    <div className="text-xs font-bold text-blue-500 uppercase tracking-wider mb-2">Recurring</div>
                                    {selectedDay.data.recurring.map((r: any, i: number) => (
                                        <div key={i} className="flex justify-between items-center p-3 bg-blue-50 rounded-xl mb-2">
                                            <span className="font-medium text-gray-700">{r.name}</span>
                                            <span className="font-bold text-blue-600">₪{r.amount}</span>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {selectedDay.data.expenses.length > 0 && (
                                <div>
                                    <div className="text-xs font-bold text-red-500 uppercase tracking-wider mb-2">Expenses</div>
                                    {selectedDay.data.expenses.map((t: any) => (
                                        <div key={t.id} className="flex justify-between items-center p-3 border border-gray-100 rounded-xl mb-2">
                                            <div>
                                                <div className="font-medium text-gray-700">{t.note || 'No description'}</div>
                                                <div className="text-xs text-gray-400">{t.category || 'Expense'}</div>
                                            </div>
                                            <span className="font-bold text-gray-800">-₪{t.amount}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
