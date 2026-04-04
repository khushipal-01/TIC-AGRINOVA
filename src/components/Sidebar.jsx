import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

const Sidebar = () => {
  const { t } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { label: t('dashboard'), path: '/dashboard' },
    { label: t('voice_assistant'), path: '/voice' },
    { label: t('crop_advisor'), path: '/crop-recommend' },
    { label: t('crop_disease'), path: '/disease' },
    { label: t('agronomist_panel'), path: '/agronomist' },
    { label: t('mandi_prices'), path: '/mandi' },
    { label: t('schemes'), path: '/schemes' },
    { label: t('profile'), path: '/profile' }
  ];

  return (
    <div className="hidden md:flex flex-col w-64 h-full bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-r border-gray-200 dark:border-gray-800 transition-colors duration-300">
      <div className="flex-1 overflow-y-auto py-6 px-4 flex flex-col gap-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 w-full text-left font-bold ${
                isActive 
                  ? 'bg-gradient-to-r from-primary/15 to-transparent text-primary dark:from-primary/30 dark:to-transparent dark:text-accent scale-[1.02] shadow-sm border-l-4 border-primary dark:border-accent' 
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50/50 dark:hover:bg-gray-900/50 hover:scale-[1.02] border-l-4 border-transparent'
              }`}
            >
              <span className="text-[16px] truncate tracking-wide">{item.label}</span>
            </button>
          );
        })}
      </div>
      <div className="p-4 border-t border-gray-200 dark:border-gray-800">
        <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/20 p-4 rounded-xl shadow-inner border border-green-200/50 dark:border-green-800/50">
          <p className="text-xs text-green-800 dark:text-green-300 font-bold pb-1 flex items-center justify-between">
            KhetSaathi Desktop <span>✨</span>
          </p>
          <p className="text-[10.5px] text-green-600 dark:text-green-400 font-semibold uppercase tracking-wider">v2.0.0 Pro Edition</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
