import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { CheckCircle2, Clock, AlertCircle, ArrowRight, Zap } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const SchemesScreen = () => {
  const { t } = useAppContext();
  
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/schemes')
      .then(res => res.json())
      .then(data => {
        setSchemes(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="flex flex-col h-full bg-[#F5F5EE] dark:bg-[#030712] min-h-screen transition-colors">
      <Navbar title={t('my_schemes')} />

      <div className="p-4 flex-1">
        
        {/* Banner with Progress Summary */}
        <div className="bg-[url('https://images.unsplash.com/photo-1605338803853-07513b8f50de?w=400')] bg-cover bg-center text-white rounded-3xl mb-6 shadow-sm relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-[#1A6B3C]/80 to-black/30"></div>
          
          <div className="relative z-10 p-5 pt-20">
            <h2 className="text-sm font-medium text-green-100 mb-1 tracking-wide">Scheme Status</h2>
            <div className="flex items-end gap-2 mb-4">
               <span className="text-4xl font-black">2</span>
               <span className="text-green-100 pb-1 font-medium">{t('enrollment_active')}</span>
            </div>
            
            <div className="bg-white/30 h-2 w-full rounded-full overflow-hidden">
              <div className="bg-white w-[40%] h-full rounded-full"></div>
            </div>
            <p className="text-xs text-green-100 mt-3 font-medium">You are eligible for 3 more schemes.</p>
          </div>
        </div>

        <h3 className="font-bold text-[#1C2B1A] dark:text-gray-100 mb-3 px-1">Your Schemes</h3>
        
        {loading ? (
          <div className="flex justify-center py-10"><p className="text-gray-500 font-bold animate-pulse">योजनाएं लोड हो रही हैं...</p></div>
        ) : (
          <div className="space-y-3">
          {schemes.map((scheme) => {
            let config = {
              borderColor: 'border-gray-100 dark:border-gray-800',
              bgLeft: 'bg-white dark:bg-gray-800',
              icon: null,
              badgeBg: '',
              badgeText: ''
            };

            switch(scheme.status) {
              case 'active':
                config.borderColor = 'border-secondary/30 dark:border-secondary/50 ring-1 ring-secondary/10';
                config.icon = <CheckCircle2 className="text-secondary dark:text-accent" size={20} />;
                config.badgeBg = 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400';
                config.badgeText = `✓ ${t('enrollment_active')}`;
                break;
              case 'pending':
                config.borderColor = 'border-yellow-400/50 dark:border-yellow-600/50 ring-1 ring-yellow-400/20';
                config.icon = <Clock className="text-yellow-500 dark:text-yellow-400" size={20} />;
                config.badgeBg = 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-400';
                config.badgeText = `⚠️ ${t('enrollment_pending')}`;
                break;
              case 'apply':
                config.borderColor = 'border-blue-200 dark:border-blue-800 ring-1 ring-blue-100';
                config.icon = <Zap className="text-blue-500 dark:text-blue-400" size={20} />;
                config.badgeBg = 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800';
                config.badgeText = `⚡ ${t('auto_eligible')}`;
                break;
            }

            return (
              <div key={scheme.id} className={`${config.bgLeft} rounded-2xl p-4 shadow-sm border ${config.borderColor} transition-colors`}>
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-[#1C2B1A] dark:text-gray-100 flex items-center gap-2">
                    {scheme.name}
                  </h4>
                  <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-md tracking-wider ${config.badgeBg}`}>
                    {config.badgeText}
                  </span>
                </div>
                
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium mb-3">{scheme.detailDesc}</p>
                
                <div className="flex flex-col gap-3 pt-3 border-t border-gray-100 dark:border-gray-700 mt-2">
                  <div className="flex justify-between items-center text-xs font-bold text-gray-400 dark:text-gray-500">
                     <span>Last Update:</span>
                     <span className="bg-gray-50 dark:bg-gray-900 px-2 py-1 rounded-md">{scheme.date}</span>
                  </div>
                  
                  {scheme.actionTitle && (
                    <a 
                      href={scheme.link}
                      target="_blank"
                      rel="noreferrer"
                      className={`w-full text-sm font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition shadow-sm ${
                        scheme.status === 'apply' 
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-md hover:-translate-y-0.5' 
                          : 'bg-gradient-to-r from-yellow-50 dark:from-yellow-900/20 to-orange-50 dark:to-orange-900/20 text-orange-700 dark:text-orange-400 hover:opacity-80 border border-orange-200 dark:border-orange-800'
                      }`}
                    >
                      {scheme.actionTitle}
                      <ArrowRight size={18} />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        )}
      </div>
    </div>
  );
};

export default SchemesScreen;
