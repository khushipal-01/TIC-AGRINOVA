import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useAppContext();

  const navItems = [
    { id: 'dashboard', label: t('home'), path: '/dashboard' },
    { id: 'crop_advisor', label: t('crop_advisor').split(' ')[0], path: '/crop-recommend' }, // using the emoji part to be small if needed, but the label handles emoji too
    { id: 'voice', label: t('voice'), path: '/voice' },
    { id: 'disease', label: t('scan'), path: '/disease' },
    { id: 'mandi', label: t('mandi'), path: '/mandi' },
    { id: 'profile', label: t('profile'), path: '/profile' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-gray-950/80 backdrop-blur-xl border-t border-gray-100 dark:border-gray-800 shadow-[0_-10px_20px_rgba(0,0,0,0.02)] dark:shadow-[0_-10px_20px_rgba(0,0,0,0.2)] pb-safe pt-2 px-2 z-50 md:hidden transition-colors duration-300">
      <div className="flex justify-between items-center max-w-md mx-auto">
        {navItems.map((item) => {
          const isActive = location.pathname.startsWith(item.path);
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center justify-center py-2 px-1 rounded-2xl min-w-[60px] transition-all duration-300 ${
                isActive 
                  ? 'text-primary dark:text-accent bg-primary/5 dark:bg-accent/10 shadow-sm scale-105' 
                  : 'text-gray-500 dark:text-gray-400 hover:scale-105 active:scale-95'
              }`}
            >
              <span className={`text-[12px] whitespace-pre flex flex-col items-center tracking-tight ${isActive ? 'font-extrabold' : 'font-semibold'}`}>
                {/* The label contains emoji and text, split it visually if desired, but native strings handle it nicely */}
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
