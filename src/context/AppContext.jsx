import React, { createContext, useState, useContext, useEffect } from 'react';
import { translations } from './translations';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [language, setLanguage] = useState('hi'); // Default to Hindi
  
  // Real User Profile Data fetched from backend
  const [userProfile, setUserProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Theme support
  const [theme, setTheme] = useState(localStorage.getItem('khetTheme') || 'light');

  // Toggle Theme
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('khetTheme', newTheme);
  };

  // Apply Theme to DOM
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // When app loads, try checking local session
  useEffect(() => {
    const session = localStorage.getItem('khetProfileDetails');
    if(session) {
       try {
         const parsed = JSON.parse(session);
         setUserProfile(parsed);
       } catch(e) {}
    }
  }, []);

  // Simple Translation Function
  const t = (key) => {
    return translations[language][key] || key;
  };

  return (
    <AppContext.Provider value={{ language, setLanguage, t, userProfile, setUserProfile, theme, toggleTheme }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
