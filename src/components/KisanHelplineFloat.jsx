import React, { useState, useEffect, useRef } from 'react';
import { Phone, X, PhoneCall, HeadphonesIcon, Leaf } from 'lucide-react';

const KisanHelplineFloat = ({ lang = 'hi' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const floatRef = useRef(null);

  // Close popup if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (floatRef.current && !floatRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Translations
  const labels = {
    hi: {
      pmKisan: 'पीएम किसान हेल्पलाइन',
      callCentre: 'किसान कॉल सेंटर',
      soilHealth: 'मृदा स्वास्थ्य / KVK',
      title: 'किसान सहायता'
    },
    en: {
      pmKisan: 'PM Kisan Helpline',
      callCentre: 'Kisan Call Centre',
      soilHealth: 'Soil Health / KVK',
      title: 'Farmer Support'
    },
    mr: {
      pmKisan: 'पीएम किसान हेल्पलाइन',
      callCentre: 'किसान कॉल सेंटर',
      soilHealth: 'मृदा आरोग्य / KVK',
      title: 'शेतकरी मदत'
    }
  };

  const currentLabels = labels[lang] || labels.hi;

  const helplines = [
    {
      id: 'pm',
      name: currentLabels.pmKisan,
      number: '1800-180-1551',
      rawNumber: '18001801551',
      color: '#2e7d32',
      badge: 'Toll Free',
      icon: <PhoneCall size={18} color="white" />
    },
    {
      id: 'kcc',
      name: currentLabels.callCentre,
      number: '155261',
      rawNumber: '155261',
      color: '#1565c0',
      badge: '24/7',
      icon: <HeadphonesIcon size={18} color="white" />
    },
    {
      id: 'soil',
      name: currentLabels.soilHealth,
      number: '1800-180-1551',
      rawNumber: '18001801551',
      color: '#e65100',
      badge: 'Expert Info',
      icon: <Leaf size={18} color="white" />
    }
  ];

  return (
    <div className="fixed bottom-[90px] md:bottom-6 right-5 z-50 flex flex-col items-end" ref={floatRef}>
      {/* Popup Panel */}
      <div 
        className={`mb-4 w-72 bg-white rounded-3xl shadow-[0_15px_40px_rgba(0,0,0,0.2)] overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] origin-bottom-right border border-gray-100
        ${isOpen ? 'scale-100 opacity-100' : 'scale-50 opacity-0 pointer-events-none'}`}
      >
        <div className="bg-gradient-to-r from-green-700 to-emerald-600 text-white p-4 font-black tracking-wide text-lg text-center shadow-inner">
          {currentLabels.title}
        </div>
        <div className="p-2">
          {helplines.map(line => (
            <a 
              key={line.id} 
              href={`tel:${line.rawNumber}`}
              className="flex items-center gap-4 p-3 rounded-2xl hover:bg-green-50 active:bg-green-100 transition-colors border-b border-gray-50 last:border-0"
            >
              <div 
                className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 shadow-sm"
                style={{ backgroundColor: line.color }}
              >
                {line.icon}
              </div>
              <div className="flex-1">
                <h4 className="text-gray-800 font-bold text-[14px] leading-tight mb-1">{line.name}</h4>
                <div className="flex items-center gap-2">
                  <span className="text-gray-700 font-black text-sm">{line.number}</span>
                  <span className="text-[9px] bg-green-100 text-green-800 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">{line.badge}</span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* FAB Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full bg-[#1A6B3C] text-white flex items-center justify-center shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all relative z-10"
      >
        {!isOpen && (
          <div className="absolute inset-0 rounded-full border-2 border-[#1A6B3C] animate-ping opacity-60" style={{ animationDuration: '2s' }} />
        )}
        <div className={`transition-transform duration-300 ${isOpen ? 'rotate-90 scale-90' : 'rotate-0 scale-100'}`}>
          {isOpen ? <X size={26} /> : <Phone size={26} fill="white" />}
        </div>
      </button>
    </div>
  );
};

export default KisanHelplineFloat;
