import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { TrendingUp, ArrowUpRight, ArrowDownRight, Bell, Sparkles } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { mandiPrices as fallbackPrices } from '../data/mockData';

const MandiScreen = () => {
  const { t, language } = useAppContext();
  const [marketData, setMarketData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/mandi?lang=${language}`)
      .then(res => res.json())
      .then(data => {
        setMarketData(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch mandi data:", err);
        setLoading(false);
      });
  }, [language]);

  // Mock chart data
  const chartData = [1980, 2020, 1990, 2050, 2100, 2135, 2180];
  const maxPrice = Math.max(...chartData);

  if (loading) {
    return (
      <div className="flex flex-col h-full bg-[#F5F5EE] dark:bg-[#030712] min-h-screen transition-colors">
        <Navbar title="मंडी भाव" />
        <div className="flex-1 flex justify-center items-center">
          <p className="text-gray-500 font-bold animate-pulse">मंडी भाव लोड हो रहे हैं...</p>
        </div>
      </div>
    );
  }

  const mainCommodity = marketData?.commodities?.[0] || { name: 'गेहूँ', price: 2180, trend: '+2.1%', volume: '1,240 quintal', quality: 'FAQ Grade' };
  const lastUpdated = marketData?.last_updated || 'आज 10:30 AM';

  return (
    <div className="flex flex-col h-full bg-[#F5F5EE] dark:bg-gray-950 min-h-screen pb-6 transition-colors">
      <Navbar title={t('mandi_prices')} />
      <div className="p-4 flex-1">
        {/* Top Current Price Card */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[#1A4480]/10 dark:border-gray-700 mb-4 animate-fade-in-up transition-colors">
          <div className="flex justify-between items-start mb-2">
            <span className="text-gray-500 dark:text-gray-400 font-semibold flex items-center gap-2">
              🌾 {mainCommodity.name}
            </span>
            <span className={`bg-${mainCommodity.trend.startsWith('+') ? 'emerald' : 'red'}-100 dark:bg-${mainCommodity.trend.startsWith('+') ? 'emerald' : 'red'}-900/30 text-${mainCommodity.trend.startsWith('+') ? 'emerald' : 'red'}-700 dark:text-${mainCommodity.trend.startsWith('+') ? 'emerald' : 'red'}-400 text-xs font-bold px-2 py-1 rounded-md flex items-center`}>
              {mainCommodity.trend.startsWith('+') ? <ArrowUpRight size={14} className="mr-0.5" /> : <ArrowDownRight size={14} className="mr-0.5" />} {mainCommodity.trend}
            </span>
          </div>
          <div className="flex items-end gap-2 mb-4">
            <h2 className="text-4xl font-black text-[#1C2B1A] dark:text-gray-100 tracking-tight">₹{mainCommodity.price}</h2>
            <span className="text-gray-400 font-medium mb-1">/ क्विंटल</span>
          </div>
          
          <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 dark:text-gray-400 font-medium mb-3 bg-gray-50 dark:bg-gray-900/50 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
             <div className="flex flex-col">
                <span>Arrival Quality</span>
                <span className="font-bold text-gray-800 dark:text-gray-200">{mainCommodity.quality}</span>
             </div>
             <div className="flex flex-col">
                <span>Volume Traded</span>
                <span className="font-bold text-gray-800 dark:text-gray-200">{mainCommodity.volume}</span>
             </div>
          </div>
          
          {/* AI Recommendation Chip */}
          <div className="bg-gradient-to-r from-blue-500/10 dark:from-blue-500/20 to-transparent border-l-4 border-blue-600 dark:border-blue-400 rounded-r-xl p-3 flex gap-2 items-start">
            <Sparkles className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" size={16} />
            <p className="text-sm font-semibold text-blue-800 dark:text-blue-300 leading-snug">
              3 दिन रुकिए — आगे भाव बढ़ने की संभावना है।
            </p>
          </div>
          <div className="text-right text-[10px] text-gray-400 dark:text-gray-500 mt-2 font-medium">
             अपडेट: {lastUpdated}
          </div>
        </div>

        {/* 7-Day Trend Chart (CSS only) */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 mb-6 transition-colors">
          <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-4">पिछले 7 दिन का भाव</h3>
          <div className="flex items-end justify-between h-32 gap-2 pb-2 mt-4 relative">
            <div className="absolute top-0 w-full border-t border-dashed border-gray-200 dark:border-gray-700"></div>
            <div className="absolute top-1/2 w-full border-t border-dashed border-gray-100 dark:border-gray-800"></div>
            
            {chartData.map((price, i) => {
              const height = `${(price / maxPrice) * 100}%`;
              const isLast = i === chartData.length - 1;
              return (
                <div key={i} className="flex flex-col items-center flex-1 z-10 group relative">
                  <div 
                    className={`w-full rounded-t-md transition-all duration-500 ${isLast ? 'bg-blue-600 dark:bg-blue-500' : 'bg-blue-600/20 dark:bg-blue-500/20 group-hover:bg-blue-600/40 dark:group-hover:bg-blue-500/40'}`} 
                    style={{ height }}
                  >
                     <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-[10px] px-2 py-1 rounded shadow-sm whitespace-nowrap transition-opacity">
                        ₹{price}
                     </div>
                  </div>
                  <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-2 font-medium">Day {i+1}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mandi List */}
        <h3 className="font-bold text-[#1C2B1A] dark:text-gray-100 mb-3 px-1">{marketData?.market} के सभी भाव</h3>
        <div className="space-y-3 mb-6">
          {marketData?.commodities?.map((commodity, index) => {
            const isBest = index === 0;
            const isPositive = commodity.trend.startsWith('+');
            const cropImages = {
               "गेहूँ (Wheat)": "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=100&h=100&fit=crop",
               "सरसों (Mustard)": "https://images.unsplash.com/photo-1592921870789-04563d55041c?w=100&h=100&fit=crop",
               "सोयाबीन (Soybean)": "https://images.unsplash.com/photo-1536054991-af553a6d20fc?w=100&h=100&fit=crop"
            };
            const imageSrc = cropImages[commodity.name] || "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=100&h=100&fit=crop";

            return (
              <div key={commodity.name} className={`bg-white dark:bg-gray-800 rounded-xl p-3 shadow-sm border flex items-center gap-3 transition-colors ${isBest ? 'border-blue-600/30 dark:border-blue-500/50 ring-1 ring-blue-600/20 dark:ring-blue-500/20' : 'border-gray-100 dark:border-gray-700'}`}>
                <img src={imageSrc} alt={commodity.name} className="w-12 h-12 rounded-lg object-cover bg-gray-100 dark:bg-gray-900 border border-gray-100 dark:border-gray-700" />
                <div className="flex-1">
                  <h4 className="font-bold text-[#1C2B1A] dark:text-gray-100 text-sm flex items-center gap-2">
                    {commodity.name}
                  </h4>
                  <div className="flex gap-2 mt-0.5">
                    <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">Vol: {commodity.volume}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-extrabold text-[#1C2B1A] dark:text-gray-100">₹{commodity.price}</div>
                  <span className={`text-[10px] font-bold flex items-center justify-end ${isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
                    {isPositive ? <ArrowUpRight size={10}/> : <ArrowDownRight size={10}/>} {commodity.trend}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Set Alert Bottom Component */}
      <div className="fixed bottom-[80px] md:bottom-6 md:left-[270px] left-0 right-0 p-4 w-full md:w-auto bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 shadow-[0_-10px_30px_rgba(0,0,0,0.05)] z-40 transition-colors">
        <div className="flex gap-2 max-w-5xl mx-auto">
          <div className="flex-1 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 flex items-center">
            <span className="text-gray-400 dark:text-gray-500 font-bold mr-2">₹</span>
            <input 
              type="number" 
              placeholder="Target price..." 
              className="bg-transparent w-full outline-none font-bold text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500"
            />
          </div>
          <button 
            onClick={async () => {
              try {
                const res = await fetch('/api/support/sms', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ phone_number: '1234567890', message: `Alert set for ${mainCommodity?.name}` })
                });
                if(res.ok) alert('IVRS/SMS अलर्ट सेट हो गया है! (Mock)');
              } catch (e) {
                console.error(e);
                alert('सर्वर से कनेक्ट नहीं हो सका');
              }
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded-xl shadow-sm hover:bg-blue-700 font-bold flex items-center gap-2 transition active:scale-95"
          >
             <Bell size={18} />
             सेट अलर्ट
          </button>
        </div>
      </div>
    </div>
  );
};

export default MandiScreen;
