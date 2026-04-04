import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Navbar = ({ title, showBack = true }) => {
  const navigate = useNavigate();
  
  return (
    <header className="glass-dark border-b border-white/10 text-white p-4 sticky top-0 z-50 flex items-center shadow-xl transition-all duration-300">
      {showBack && (
        <button 
          onClick={() => navigate(-1)} 
          className="mr-3 p-1.5 bg-white/10 rounded-full hover:bg-white/20 hover:scale-105 transition-all active:scale-95 border border-white/5 shadow-sm"
          aria-label="Go back"
        >
          <ArrowLeft size={22} />
        </button>
      )}
      <h1 className="text-xl font-bold tracking-wide drop-shadow-md">{title}</h1>
    </header>
  );
};

export default Navbar;
