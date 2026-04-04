import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { useAppContext } from '../context/AppContext';
import { 
  User, CreditCard, Calendar, Settings, 
  MapPin, Bell, WifiOff, Globe, LogOut, Download, QrCode, CheckCircle
} from 'lucide-react';

const ProfileScreen = () => {
  const { t, language, setLanguage } = useAppContext();
  const [activeTab, setActiveTab] = useState('profile');
  const [profileData, setProfileData] = useState(null);

  useEffect(() => {
    const session = JSON.parse(localStorage.getItem('khetProfileDetails'));
    // Fallback data structure if API fails
    const fallbackProfile = {
      name: session?.name || "किसान",
      id: session?.id || "KS-00000",
      phone: session?.phone || "0000000000",
      village: session?.village || "अज्ञात",
      district: session?.city || "अज्ञात",
      landSize: session?.land || "2.5",
      landUnit: "Acres",
      income: { total: session?.income || 0, soybean: 0, wheat: 0 },
      landDetails: {
        ownership: "Self-Owned (स्व-स्वामित्व)",
        soil: "Black Cotton Soil (काली मिट्टी)",
        history: "Soybean -> Wheat -> Moong",
        irrigation: "Borewell & Canal (बोरवेल और नहर)",
        recommended: ["Red Gram (तुअर)", "Mustard (सरसों)"]
      }
    };

    if (session && session.phone) {
      fetch(`/api/profile/${session.phone}`)
        .then(res => {
           if(!res.ok) throw new Error("API failed");
           return res.json();
        })
        .then(data => {
           // Ensure landDetails exist even if backend was older
           if(!data.landDetails) data.landDetails = fallbackProfile.landDetails;
           if(!data.income) data.income = fallbackProfile.income;
           setProfileData(data);
        })
        .catch(err => {
          console.error("Profile fetch error, using fallback:", err);
          setProfileData(fallbackProfile);
        });
    } else {
        setProfileData(fallbackProfile);
    }
  }, []);

  const tabs = [
    { id: 'profile', icon: <User size={20} />, label: t('profile') },
    { id: 'land',    icon: <Globe size={20} />, label: "खेत (Land)" },
    { id: 'idcard',  icon: <CreditCard size={20} />, label: t('id_card') },
    { id: 'calendar', icon: <Calendar size={20} />, label: t('calendar') },
    { id: 'settings', icon: <Settings size={20} />, label: t('settings') }
  ];

  return (
    <div className="flex flex-col h-full bg-theme-main min-h-screen relative transition-colors">
      <div className="absolute inset-0 bg-[#F5F5EE]/80 dark:bg-gray-950/90 backdrop-blur-md z-0 pointer-events-none"></div>
      <div className="relative z-10 w-full flex flex-col min-h-screen animate-slide-up">
      <Navbar title={t('profile')} />

      {/* Tabs Menu (Frosted Glass Pill Container) */}
      <div className="px-4 pt-4 pb-2 z-20">
        <div className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-2xl rounded-[20px] p-1.5 flex gap-1.5 overflow-x-auto hide-scrollbar shadow-sm border border-gray-100/50 dark:border-gray-800/50">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-[14px] transition-all duration-300 ease-out min-w-max ${
                  isActive 
                    ? 'bg-[#1A6B3C] text-white shadow-[0_8px_16px_-4px_rgba(26,107,60,0.4)] transform scale-[1.02]' 
                    : 'bg-transparent text-gray-500 hover:bg-green-50/50 hover:text-green-700 dark:text-gray-400 dark:hover:bg-gray-800/50'
                }`}
              >
                 <div className={`transition-transform duration-300 ${isActive ? 'scale-110' : 'opacity-80'}`}>
                   {tab.icon}
                 </div>
                 <span className={`text-[13px] tracking-wide ${isActive ? 'font-black' : 'font-bold opacity-90'}`}>
                   {tab.label}
                 </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4 flex-1 overflow-y-auto pb-24">
        
        {/* TAB: PROFILE & INCOME */}
        {activeTab === 'profile' && !profileData && (
          <div className="flex justify-center py-10"><p className="text-gray-500 font-bold animate-pulse">प्रोफ़ाइल लोड हो रही है...</p></div>
        )}
        {activeTab === 'profile' && profileData && (
          <div className="animate-fade-in-up space-y-5 mt-2">
            {/* User Data Card */}
            <div className="glass rounded-3xl p-5 shadow-lg border border-white/40 dark:border-white/10 flex items-center gap-4 hover-lift">
              <div className="w-16 h-16 bg-gradient-to-br from-emerald-100 to-green-200 dark:from-emerald-900/50 dark:to-green-800/50 rounded-2xl flex items-center justify-center text-[#1A6B3C] dark:text-green-400 flex-shrink-0 shadow-inner border border-white/50 dark:border-gray-700">
                <User size={32} />
              </div>
              <div className="flex-1">
                <h2 className="font-black text-xl text-gray-800 dark:text-gray-100">{profileData.name}</h2>
                <div className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1.5 flex items-center gap-1">
                  <MapPin size={14} className="text-green-600 dark:text-green-500"/> {profileData.village}, {profileData.district}
                </div>
                <div className="bg-gradient-to-r from-orange-100 to-yellow-100 dark:from-orange-900/30 dark:to-yellow-900/30 border border-orange-200 dark:border-orange-800/50 text-orange-800 dark:text-orange-400 text-xs px-3 py-1 rounded-full inline-block font-black shadow-sm">
                  {profileData.landSize} {profileData.landUnit}
                </div>
              </div>
            </div>

            {/* Income Tracker */}
            <h3 className="font-bold text-[#1C2B1A] mt-6 px-1">{t('income_tracker')}</h3>
            <div className="bg-green-800 text-white rounded-3xl p-5 shadow-lg relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-bl-full pointer-events-none"></div>
               <p className="text-green-200 text-sm font-medium mb-1">{t('total_income')}</p>
               <h1 className="text-3xl font-black tracking-tight">₹{Number(profileData.income?.total || 0).toLocaleString('en-IN')}</h1>
               
               <div className="mt-6 space-y-3">
                 <div>
                   <div className="flex justify-between text-xs font-medium text-green-200 mb-1.5">
                     <span>Soybean (सोयाबीन)</span>
                     <span>₹{Number(profileData.income?.soybean || 0).toLocaleString('en-IN')}</span>
                   </div>
                   <div className="w-full bg-green-900/50 h-2 rounded-full overflow-hidden">
                     <div className="bg-yellow-400 h-full rounded-full" style={{width: `${(profileData.income?.soybean / profileData.income?.total)*100 || 0}%`}}></div>
                   </div>
                 </div>
                 <div>
                   <div className="flex justify-between text-xs font-medium text-green-200 mb-1.5">
                     <span>Wheat (गेहूँ)</span>
                     <span>₹{Number(profileData.income?.wheat || 0).toLocaleString('en-IN')}</span>
                   </div>
                   <div className="w-full bg-green-900/50 h-2 rounded-full overflow-hidden">
                     <div className="bg-green-400 h-full rounded-full" style={{width: `${(profileData.income?.wheat / profileData.income?.total)*100 || 0}%`}}></div>
                   </div>
                 </div>
               </div>
            </div>
          </div>
        )}

        {/* TAB: LAND DETAILS */}
        {activeTab === 'land' && !profileData && (
           <div className="flex justify-center py-10"><p className="text-gray-500 font-bold animate-pulse">डेटा लोड हो रहा है...</p></div>
        )}
        {activeTab === 'land' && profileData && (
          <div className="animate-fade-in-up space-y-5 mt-2">
             <div className="bg-gradient-to-br from-[#1A6B3C] to-[#0f4423] text-white rounded-[32px] p-6 shadow-2xl relative overflow-hidden flex items-center justify-between border border-white/10 hover-lift">
               <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-bl-full pointer-events-none blur-sm"></div>
                <div className="relative z-10">
                  <h2 className="text-xs font-black text-green-200 uppercase tracking-widest mb-1.5 opacity-80">खेत का आकार</h2>
                  <h1 className="text-4xl font-black tracking-tight">{profileData.landSize} <span className="text-xl font-bold opacity-80">Acres</span></h1>
                </div>
                <Globe size={50} className="text-green-300 opacity-90 drop-shadow-lg relative z-10 animate-float" />
             </div>

             <h3 className="font-extrabold text-[#1C2B1A] dark:text-gray-100 mt-6 px-1 text-lg">भूमि की पूरी जानकारी</h3>
             <div className="glass rounded-3xl p-5 shadow-md border border-white/40 dark:border-white/10 flex flex-col gap-4">
                <div className="flex justify-between border-b border-gray-200/50 dark:border-gray-700/50 pb-3">
                   <div className="text-sm text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">स्वामित्व (Ownership)</div>
                   <div className="text-sm text-gray-800 dark:text-gray-100 font-black">{profileData.landDetails?.ownership}</div>
                </div>
                <div className="flex justify-between border-b border-gray-200/50 dark:border-gray-700/50 pb-3">
                   <div className="text-sm text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">मिट्टी का प्रकार (Soil)</div>
                   <div className="text-sm text-gray-800 dark:text-gray-100 font-black">{profileData.landDetails?.soil}</div>
                </div>
                <div className="flex justify-between border-b border-gray-200/50 dark:border-gray-700/50 pb-3">
                   <div className="text-sm text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">सिंचाई (Irrigation)</div>
                   <div className="text-sm text-gray-800 dark:text-gray-100 font-black">{profileData.landDetails?.irrigation}</div>
                </div>
                <div className="flex justify-between">
                   <div className="text-sm text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">फसल इतिहास (History)</div>
                   <div className="text-sm text-gray-800 dark:text-gray-100 font-black max-w-[50%] text-right leading-tight">{profileData.landDetails?.history}</div>
                </div>
             </div>

             <h3 className="font-extrabold text-[#1C2B1A] dark:text-gray-100 mt-6 px-1 text-lg flex items-center gap-1">✨ AI Recommended Crops</h3>
             <div className="flex gap-2 flex-wrap">
               {profileData.landDetails?.recommended?.map((crop, idx) => (
                 <span key={idx} className="bg-orange-50 text-orange-700 font-bold text-sm px-4 py-2 rounded-xl border border-orange-100 shadow-sm grow text-center">
                   {crop}
                 </span>
               ))}
             </div>
          </div>
        )}

        {/* TAB: ID CARD */}
        {activeTab === 'idcard' && !profileData && (
          <div className="flex justify-center py-10"><p className="text-gray-500 font-bold animate-pulse">कार्ड लोड हो रहा है...</p></div>
        )}
        {activeTab === 'idcard' && profileData && (
          <div className="animate-fade-in-up flex flex-col items-center pt-4">
            <div className="w-full max-w-[340px] bg-gradient-to-br from-[#0B4A23] to-[#128a42] rounded-[32px] shadow-[0_15px_40px_rgba(26,107,60,0.4)] p-7 relative overflow-hidden text-white border-2 border-emerald-300/40 animate-pulse-glow hover-lift">
              {/* Holographic Effects */}
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/20 rounded-full blur-3xl pointer-events-none translate-x-12 -translate-y-12 mix-blend-overlay"></div>
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-yellow-400/20 rounded-full blur-2xl pointer-events-none -translate-x-10 translate-y-10 mix-blend-overlay"></div>
              
              <div className="flex justify-between items-start mb-8 relative z-10 border-b border-white/20 pb-4">
                 <div>
                   <h1 className="text-2xl font-black tracking-widest drop-shadow-md">KhetSaathi</h1>
                   <p className="text-[10px] text-green-200 tracking-[0.2em] uppercase font-bold bg-black/20 inline-block px-2 py-0.5 rounded-full mt-1">Smart Farmer ID</p>
                 </div>
                 <div className="bg-white p-1.5 rounded-xl shadow-inner rotate-3">
                   <QrCode size={46} className="text-[#0B4A23]" />
                 </div>
              </div>

              <div className="space-y-5 mb-8 relative z-10">
                <div>
                  <p className="text-[10px] text-emerald-200 uppercase font-black tracking-widest mb-1 opacity-80">Farmer Name</p>
                  <p className="font-black text-2xl tracking-wide drop-shadow-md">{profileData.name}</p>
                </div>
                <div className="flex justify-between">
                  <div>
                    <p className="text-[10px] text-emerald-200 uppercase font-black tracking-widest mb-1 opacity-80">ID No.</p>
                    <p className="font-mono font-bold text-sm bg-black/20 px-2 py-1 rounded w-fit tracking-widest">{profileData.id}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-emerald-200 uppercase font-black tracking-widest mb-1 opacity-80">Registered Land</p>
                    <p className="font-bold text-lg">{profileData.landSize} <span className="text-xs">{profileData.landUnit}</span></p>
                  </div>
                </div>
              </div>
              
              <div className="pt-4 border-t border-emerald-400/30 flex justify-between items-center text-xs font-bold relative z-10 bg-black/10 -mx-7 -mb-7 px-7 py-4 rounded-b-[32px]">
                <span className="flex items-center gap-1.5 text-yellow-300">
                  <CheckCircle size={14} /> Govt. Verified
                </span>
                <span className="text-emerald-100 opacity-90">Valid: 12/2028</span>
              </div>
            </div>

            <button className="mt-10 bg-white border border-green-200 text-green-800 px-8 py-3.5 rounded-full font-black text-sm flex items-center gap-2 shadow-xl hover:shadow-2xl hover:scale-105 transition-all">
              <Download size={18} /> Download HD Card
            </button>
          </div>
        )}

        {/* TAB: CALENDAR */}
        {activeTab === 'calendar' && (
          <div className="animate-fade-in-up space-y-4">
             <div className="bg-orange-50 border-l-4 border-orange-500 rounded-r-2xl p-4 shadow-sm relative overflow-hidden">
               <div className="flex justify-between items-start">
                 <div>
                   <p className="text-xs font-black text-orange-600 tracking-wider uppercase mb-1">{t('urgent_task')}</p>
                   <h3 className="font-bold text-gray-800 text-lg mb-1">गेहूँ की कटाई</h3>
                   <p className="text-gray-600 text-sm">आने वाले 2 दिन में होने वाली बारिश से पहले.</p>
                 </div>
                 <div className="bg-orange-100 text-orange-700 font-bold px-3 py-1 rounded-xl text-sm">
                   Today
                 </div>
               </div>
             </div>

             <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 space-y-5">
               <h3 className="font-bold text-[#1C2B1A]">{t('upcoming_task')}</h3>
               
               <div className="flex gap-4 items-start relative pb-4 border-b border-gray-50">
                 <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex flex-col items-center justify-center flex-shrink-0">
                   <span className="text-xs font-bold uppercase">APR</span>
                   <span className="text-lg font-black leading-none">05</span>
                 </div>
                 <div>
                   <h4 className="font-bold text-gray-800">खेत की जुताई</h4>
                   <p className="text-gray-500 text-sm mt-0.5">गर्मी की फसल की तैयारी</p>
                 </div>
               </div>

               <div className="flex gap-4 items-start">
                 <div className="w-12 h-12 bg-gray-50 text-gray-400 rounded-2xl flex flex-col items-center justify-center flex-shrink-0">
                   <span className="text-xs font-bold uppercase">APR</span>
                   <span className="text-lg font-black leading-none">12</span>
                 </div>
                 <div>
                   <h4 className="font-bold text-gray-800">PM-KISAN किश्त</h4>
                   <p className="text-gray-500 text-sm mt-0.5">₹2,000 बैंक में आएंगे</p>
                 </div>
               </div>
             </div>
          </div>
        )}

        {/* TAB: SETTINGS */}
        {activeTab === 'settings' && (
          <div className="animate-fade-in-up space-y-4">
            
            <div className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm">
              {/* Language Selection */}
              <div className="p-4 border-b border-gray-50">
                <div className="flex items-center gap-3 mb-4">
                  <Globe className="text-blue-500" size={24} />
                  <h3 className="font-bold text-gray-800 text-lg">{t('language')}</h3>
                </div>
                
                <div className="flex gap-3">
                  <button 
                    onClick={() => setLanguage('hi')}
                    className={`flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 border-2 transition-all ${language === 'hi' ? 'bg-blue-50 border-blue-500 text-blue-700' : 'border-gray-100 text-gray-500 bg-white'}`}
                  >
                    {language === 'hi' && <CheckCircle size={18} />}
                    {t('hindi')}
                  </button>
                  <button 
                    onClick={() => setLanguage('en')}
                    className={`flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 border-2 transition-all ${language === 'en' ? 'bg-blue-50 border-blue-500 text-blue-700' : 'border-gray-100 text-gray-500 bg-white'}`}
                  >
                    {language === 'en' && <CheckCircle size={18} />}
                    {t('english')}
                  </button>
                </div>
              </div>

              {/* Toggles */}
              <div className="p-2 space-y-1">
                <button className="w-full p-3 flex justify-between items-center bg-white hover:bg-gray-50 rounded-xl transition-colors">
                  <div className="flex items-center gap-3 font-medium text-gray-700">
                    <Bell size={20} className="text-purple-500" />
                    {t('notifications')}
                  </div>
                  <div className="w-10 h-6 bg-green-500 rounded-full relative">
                    <div className="w-4 h-4 bg-white rounded-full absolute right-1 top-1 shadow-sm"></div>
                  </div>
                </button>
                
                <button className="w-full p-3 flex justify-between items-center bg-white hover:bg-gray-50 rounded-xl transition-colors">
                  <div className="flex items-center gap-3 font-medium text-gray-700">
                    <WifiOff size={20} className="text-gray-400" />
                    {t('offline_mode')}
                  </div>
                  <div className="w-10 h-6 bg-gray-200 rounded-full relative">
                    <div className="w-4 h-4 bg-white rounded-full absolute left-1 top-1 shadow-sm"></div>
                  </div>
                </button>
              </div>
            </div>

            <button className="w-full bg-red-50 text-red-600 rounded-2xl p-4 font-bold flex justify-center items-center gap-2 mt-8">
              <LogOut size={20} />
              {t('logout')}
            </button>
          </div>
        )}

      </div>
      </div>
    </div>
  );
}

export default ProfileScreen;
