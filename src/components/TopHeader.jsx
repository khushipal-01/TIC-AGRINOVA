import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Moon, Sun, User, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TopHeader = () => {
  const { theme, toggleTheme, userProfile } = useAppContext();
  const navigate = useNavigate();

  return (
    <div className="w-full h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-4 sticky top-0 z-50 transition-colors">
      <div className="flex items-center gap-3">
        <div className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300">
          <span className="font-bold text-lg text-primary dark:text-accent">KS</span>
        </div>
        <div className="hidden md:block">
          <h1 className="text-xl font-bold text-primary dark:text-accent tracking-wide">
            KhetSaathi<span className="text-orange-500">.</span>
          </h1>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleTheme} 
          className="p-2 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        
        <div 
          onClick={() => navigate('/profile')}
          className="flex items-center gap-2 cursor-pointer bg-green-50 dark:bg-green-900/30 px-3 py-1.5 rounded-full border border-green-100 dark:border-green-800/50"
        >
          <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white font-bold text-sm">
            {userProfile?.name ? userProfile.name.charAt(0) : <User size={14} />}
          </div>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-200 hidden sm:block">
            {userProfile?.name || 'Kisan'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default TopHeader;
