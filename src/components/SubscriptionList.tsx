import { useData } from '../context/DataContext';

export const SubscriptionList = () => {
    const { recurring } = useData();

    if (recurring.length === 0) {
        return (
            <div className="text-center p-6 bg-white/50 rounded-xl border border-dashed border-gray-300">
                <div className="text-gray-400 text-sm">No active subscriptions</div>
            </div>
        );
    }

    // Helper: Detect Brand from Name
    const getBrand = (name: string) => {
        const n = name.toLowerCase();
        if (n.includes('netflix')) return { color: '#E50914', icon: '🍿', name: 'Netflix' };
        if (n.includes('spotify')) return { color: '#1DB954', icon: '🎧', name: 'Spotify' };
        if (n.includes('apple')) return { color: '#000000', icon: '🍎', name: 'Apple' };
        if (n.includes('google') || n.includes('youtube')) return { color: '#FF0000', icon: '▶️', name: 'Google' };
        if (n.includes('disney')) return { color: '#113CCF', icon: '🏰', name: 'Disney+' };
        if (n.includes('amazon') || n.includes('prime')) return { color: '#00A8E1', icon: '📦', name: 'Amazon' };
        if (n.includes('gym') || n.includes('homes') || n.includes('holmes')) return { color: '#FFA500', icon: '💪', name: 'Gym' };
        if (n.includes('partner') || n.includes('electric')) return { color: '#FFD700', icon: '⚡', name: 'Bills' };
        return { color: '#4F46E5', icon: '🔄', name: name };
    };

    const totalMonthly = recurring.reduce((sum, r) => sum + r.amount, 0);

    return (
        <div className="space-y-4">

            {/* Summary Card */}
            <div className="bg-gradient-to-br from-indigo-600 to-purple-600 text-white p-5 rounded-2xl shadow-lg shadow-indigo-500/20 text-center">
                <div className="text-sm opacity-80 mb-1">Monthly Fixed Costs</div>
                <div className="text-3xl font-bold">₪{totalMonthly.toLocaleString()}</div>
                <div className="text-[10px] mt-2 opacity-70 bg-white/20 inline-block px-2 py-1 rounded-lg">
                    📉 Auto-managed
                </div>
            </div>

            {/* List */}
            <div className="space-y-3">
                {recurring.map(r => {
                    const brand = getBrand(r.name);
                    const nextDate = new Date(r.nextDate);
                    const today = new Date();
                    const diffTime = nextDate.getTime() - today.getTime();
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                    const timeText = diffDays < 0 ? 'Today!' : `in ${diffDays} days`;

                    return (
                        <div key={r.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between relative overflow-hidden">
                            {/* Brand Stripe */}
                            <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: brand.color }}></div>

                            <div className="flex items-center gap-3 pl-2">
                                <div
                                    className="w-10 h-10 rounded-full flex items-center justify-center text-xl shadow-sm"
                                    style={{ backgroundColor: `${brand.color}15`, color: brand.color }}
                                >
                                    {brand.icon}
                                </div>
                                <div>
                                    <div className="font-bold text-gray-900">{brand.name}</div>
                                    <div className="text-xs text-gray-500 font-medium">
                                        {timeText} • <span className="opacity-75">{r.nextDate.split('-').reverse().slice(0, 2).join('/')}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="text-right">
                                <div className="font-bold text-gray-900">₪{r.amount}</div>
                                <button className="text-[10px] text-red-400 hover:text-red-600 font-medium">Cancel</button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
