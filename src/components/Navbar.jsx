import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Navbar = ({ title, showBack = true }) => {
  const navigate = useNavigate();
  
  return (
    <header className="bg-[#1A6B3C] text-white p-4 sticky top-0 z-50 flex items-center shadow-md">
      {showBack && (
        <button 
          onClick={() => navigate(-1)} 
          className="mr-3 p-1 rounded-full hover:bg-white/20 transition active:scale-95"
          aria-label="Go back"
        >
          <ArrowLeft size={24} />
        </button>
      )}
      <h1 className="text-xl font-semibold tracking-wide">{title}</h1>
    </header>
  );
};

export default Navbar;
