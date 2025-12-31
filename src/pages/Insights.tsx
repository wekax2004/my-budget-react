import { useState } from 'react';
import { useAnalytics } from '../hooks/useAnalytics';
import { CategoryPieChart } from '../components/charts/CategoryPieChart';
import { DailyBarChart } from '../components/charts/DailyBarChart';
import { ForecastView } from '../components/ForecastView';
import { SmartAdvisor } from '../components/SmartAdvisor';
import { ListModal } from '../components/ListModal';

export default function Insights() {
    const analytics = useAnalytics();
    const [viewForecast, setViewForecast] = useState(false);
    const [viewPie, setViewPie] = useState(false);
    const [viewBar, setViewBar] = useState(false);

    if (!analytics) {
        return (
            <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center text-center">
                <div>
                    <div className="text-4xl mb-4">📊</div>
                    <h2 className="text-xl font-bold text-gray-800">Not enough data</h2>
                    <p className="text-gray-500 text-sm mt-2">Add some expenses to see insights!</p>
                </div>
            </div>
        );
    }

    const { categoryData, dailyData } = analytics;

    return (
        <div className="min-h-screen bg-gray-50 pb-24">
            <header className="bg-white p-6 sticky top-0 z-10 shadow-sm border-b border-gray-100">
                <h1 className="text-2xl font-bold text-gray-900">Insights</h1>
                <p className="text-sm text-gray-500">Financial Overview</p>
            </header>

            <div className="p-4 space-y-6">

                {/* 1. Smart Advisor (Always Visible) */}
                <SmartAdvisor />

                {/* 2. Mini Forecast Chart */}
                <div onClick={() => setViewForecast(true)} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 cursor-pointer active:scale-95 transition-all hover:border-blue-200 group">
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="font-bold text-gray-800 text-sm">🔮 Forecast</h3>
                        <span className="text-xs text-blue-500 font-medium opacity-0 group-hover:opacity-100 transition-opacity">Expand ↗</span>
                    </div>
                    <div className="pointer-events-none">
                        {/* We use pointer-events-none so clicking the chart triggers the parent onClick */}
                        <ForecastView isMini={true} />
                    </div>
                </div>

                {/* 3. Grid for Pie & Bar */}
                <div className="grid grid-cols-2 gap-4">
                    {/* Mini Pie */}
                    <div onClick={() => setViewPie(true)} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 cursor-pointer active:scale-95 transition-all hover:border-purple-200 group h-48 flex flex-col">
                        <div className="flex justify-between items-center mb-2">
                            <div className="w-8 h-8 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-lg">🍩</div>
                            <span className="text-xs text-purple-500 font-medium opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                        </div>
                        <div className="font-bold text-gray-800 text-xs mb-1">Categories</div>
                        <div className="flex-1 min-h-0 pointer-events-none relative -ml-2">
                            {/* Scale down content to fit mini view if needed, or just let ResponsiveContainer handle it */}
                            <CategoryPieChart data={categoryData} isMini={true} />
                        </div>
                    </div>

                    {/* Mini Bar */}
                    <div onClick={() => setViewBar(true)} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 cursor-pointer active:scale-95 transition-all hover:border-indigo-200 group h-48 flex flex-col">
                        <div className="flex justify-between items-center mb-2">
                            <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-lg">📊</div>
                            <span className="text-xs text-indigo-500 font-medium opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                        </div>
                        <div className="font-bold text-gray-800 text-xs mb-1">Trends</div>
                        <div className="flex-1 min-h-0 pointer-events-none -ml-4">
                            <DailyBarChart data={dailyData} isMini={true} />
                        </div>
                    </div>
                </div>

            </div>

            {/* Modals for Full View */}
            <ListModal isOpen={viewForecast} onClose={() => setViewForecast(false)} title="30-Day Forecast 🔮">
                <div className="h-[60vh] w-full">
                    <ForecastView />
                </div>
            </ListModal>

            <ListModal isOpen={viewPie} onClose={() => setViewPie(false)} title="Spending Categories 🍩">
                <div className="h-[50vh] w-full">
                    <CategoryPieChart data={categoryData} />
                </div>
            </ListModal>

            <ListModal isOpen={viewBar} onClose={() => setViewBar(false)} title="Daily Trends 📊">
                <div className="h-[50vh] w-full">
                    <DailyBarChart data={dailyData} />
                </div>
            </ListModal>

        </div>
    );
};
