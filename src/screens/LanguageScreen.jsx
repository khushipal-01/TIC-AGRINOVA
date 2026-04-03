import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Leaf, ArrowRight, Languages } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const LanguageScreen = () => {
  const navigate = useNavigate();
  const { language, setLanguage } = useAppContext();

  const handleSelect = (code) => {
    setLanguage(code);
    navigate('/login');
  };

  return (
    <div className="h-full min-h-screen bg-[#F5F5EE] flex flex-col items-center p-6 justify-center relative">
      <div className="w-full flex items-center justify-center mb-10 gap-3 animate-fade-in-up">
        <div className="bg-[#1A6B3C] p-3 rounded-full shadow-md">
          <Languages className="text-white" size={32} />
        </div>
      </div>

      <div className="w-full bg-white rounded-3xl p-6 shadow-sm border border-gray-100 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
        <h2 className="text-2xl font-black text-[#1C2B1A] mb-2 text-center">भाषा चुनें</h2>
        <p className="text-gray-500 mb-8 text-sm text-center font-medium">Choose your preferred language</p>

        <div className="flex flex-col gap-4">
          {/* Hindi - Default Emphasized */}
          <button 
            onClick={() => handleSelect('hi')}
            className={`w-full py-5 px-4 rounded-2xl font-bold flex items-center justify-between shadow-sm transition-all transform active:scale-95 ${
              language === 'hi' 
                ? 'bg-[#1A6B3C] text-white border-2 border-[#1A6B3C] scale-105' 
                : 'bg-green-50 text-[#1A6B3C] border-2 border-green-200 hover:bg-[#EEF4E8]'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl">🇮🇳</span>
              <div className="flex flex-col items-start pr-2">
                 <span className="text-xl">हिंदी</span>
                 <span className={`text-xs font-medium ${language === 'hi' ? 'text-green-100' : 'text-gray-500'}`}>सर्वश्रेष्ठ अनुभव के लिए</span>
              </div>
            </div>
            <ArrowRight size={24} className={language === 'hi' ? 'text-white' : 'text-[#1A6B3C]'} />
          </button>

          {/* English */}
          <button 
            onClick={() => handleSelect('en')}
            className={`w-full py-5 px-4 rounded-2xl font-bold flex items-center justify-between shadow-sm border-2 transition-all transform active:scale-95 ${
              language === 'en' 
                ? 'bg-[#1A6B3C] text-white border-[#1A6B3C]' 
                : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl">🇬🇧</span>
              <span className="text-xl px-2">English</span>
            </div>
            <ArrowRight size={24} className={language === 'en' ? 'text-white' : 'text-gray-400'} />
          </button>
        </div>
      </div>

      <div className="absolute bottom-8 flex flex-col items-center justify-center gap-1 text-gray-400 text-xs">
        <Leaf size={16} className="text-[#1A6B3C]/50" />
        <span className="tracking-widest uppercase font-bold text-[#1C2B1A]/40">KhetSaathi App</span>
      </div>
    </div>
  );
};

export default LanguageScreen;
