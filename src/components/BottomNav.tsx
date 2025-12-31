import { useNavigate, useLocation } from 'react-router-dom';
import { Home, PieChart, Settings } from 'lucide-react';

export const BottomNav = ({ onSettingsClick }: { onSettingsClick: () => void }) => {
    const navigate = useNavigate();
    const location = useLocation();

    const isActive = (path: string) => location.pathname === path;

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-2 pb-6 flex justify-between items-center shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-30">

            <button
                onClick={() => navigate('/')}
                className={`flex flex-col items-center gap-1 ${isActive('/') ? 'text-primary' : 'text-gray-400 hover:text-gray-600'}`}
            >
                <Home size={24} strokeWidth={isActive('/') ? 2.5 : 2} />
                <span className="text-[10px] font-medium">Home</span>
            </button>

            <button
                onClick={() => navigate('/insights')}
                className={`flex flex-col items-center gap-1 ${isActive('/insights') ? 'text-primary' : 'text-gray-400 hover:text-gray-600'}`}
            >
                <PieChart size={24} />
                <span className="text-[10px] font-medium">Insights</span>
            </button>

            {/* FAB Placeholder - Centered Gap */}
            <div className="w-16"></div>

            <button
                onClick={() => navigate('/calendar')}
                className={`flex flex-col items-center gap-1 ${isActive('/calendar') ? 'text-primary' : 'text-gray-400 hover:text-gray-600'}`}
            >
                <span className="text-xl">📅</span>
                <span className="text-[10px] font-medium">Calendar</span>
            </button>

            <button
                onClick={onSettingsClick}
                className="flex flex-col items-center gap-1 text-gray-400 hover:text-gray-600"
            >
                <Settings size={24} />
                <span className="text-[10px] font-medium">Settings</span>
            </button>

        </div>
    );
};
