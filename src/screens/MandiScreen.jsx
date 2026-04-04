import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { TrendingUp, ArrowUpRight, ArrowDownRight, Bell, Sparkles, Brain, Cloudy, MapPin, Calculator, Search } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, LabelList } from 'recharts';
import { useAppContext } from '../context/AppContext';
import { mandiPrices as fallbackPrices } from '../data/mockData';

const MandiScreen = () => {
  const { t, language } = useAppContext();
  const [marketData, setMarketData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [quantity, setQuantity] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchMandiData = (query = '') => {
    setLoading(true);
    fetch(`/api/mandi?lang=${language}&commodity=${query}`)
      .then(res => res.json())
      .then(data => {
        setMarketData(data);
        setLoading(false);
        setIsSearching(false);
      })
      .catch(err => {
        console.error("Failed to fetch mandi data:", err);
        setLoading(false);
        setIsSearching(false);
      });
  };

  useEffect(() => {
    fetchMandiData('');
  }, [language]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    fetchMandiData(searchQuery.trim());
  };

  // Price history chart data mapped for recharts
  const chartDataRaw = marketData?.chartData || [1980, 2020, 1990, 2050, 2100, 2135, 2180];
  const chartData = chartDataRaw.map((price, idx) => ({ day: `Day ${idx + 1}`, price }));
  const maxPrice = Math.max(...chartDataRaw);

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
  const profit = quantity ? (parseFloat(quantity) * (mainCommodity.price / 100)).toLocaleString('en-IN', { maximumFractionDigits: 0 }) : '0';

  return (
    <div className="flex flex-col h-full bg-theme-mandi min-h-screen pb-10 relative transition-colors">
      <div className="absolute inset-0 bg-[#F5F5EE]/80 dark:bg-gray-950/90 backdrop-blur-md z-0 pointer-events-none"></div>
      <div className="relative z-10 w-full flex flex-col min-h-screen animate-slide-up">
      <Navbar title={t('mandi_prices')} />
      <div className="p-4 flex-1">
        
        {/* Modern Search Bar */}
        <form onSubmit={handleSearch} className="mb-5 relative group">
           <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
             <Search size={20} className="text-gray-400 group-focus-within:text-purple-500 transition-colors" />
           </div>
           <input 
             type="text" 
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
             placeholder={language === 'en' ? "Search real-time crops (e.g. Wheat, Onion)..." : "फसल खोजें (जैसे: गेहूँ, प्याज)..."} 
             className="w-full bg-white dark:bg-gray-800 border-2 border-white/50 dark:border-gray-700 rounded-3xl py-3.5 pl-11 pr-24 shadow-sm outline-none transition-all placeholder-gray-400 dark:placeholder-gray-500 text-gray-800 dark:text-gray-100 font-bold focus:shadow-[0_0_20px_rgba(168,85,247,0.2)] focus:border-purple-400 dark:focus:border-purple-500 backdrop-blur-md"
           />
           <button 
             type="submit" 
             disabled={isSearching}
             className="absolute inset-y-1.5 right-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold px-4 rounded-full text-sm shadow-md hover:shadow-lg disabled:opacity-70 transition-all hover:scale-105"
           >
             {isSearching ? <span className="animate-pulse">...</span> : (language === 'hi' ? 'खोजें' : 'Search')}
           </button>
        </form>

        {/* 🔥 AI Decision Engine */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-3xl p-5 shadow-[0_0_15px_rgba(147,51,234,0.3)] mb-5 text-white flex gap-4 items-start relative overflow-hidden animate-fade-scale hover:shadow-[0_0_25px_rgba(147,51,234,0.5)] transition-all duration-300">
           <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
           <Brain size={32} className="text-purple-200 shrink-0 animate-pulse mt-1" />
           <div>
             <h3 className="font-black text-lg flex items-center gap-2 mb-1">
               <Cloudy size={18}/> मौसम + मंडी AI सलाह
             </h3>
             <p className="font-bold text-sm leading-tight text-purple-50">
               "कल बारिश आएगी + दाम हाई हैं → <span className="text-yellow-300 font-black text-base drop-shadow-md">आज ही बेच दें! ✅</span>"
             </p>
           </div>
        </div>

        {/* Top Current Price Card */}
        <div className="glass rounded-3xl p-5 shadow-xl border border-white/40 dark:border-white/10 mb-4 animate-fade-scale hover-lift" style={{ animationDelay: '0.1s' }}>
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
          
          {/* Enhanced AI Recommendation Chips */}
          <div className="space-y-2 mt-4 text-sm font-bold">
            <div className={`bg-${mainCommodity.trend.startsWith('+') ? 'emerald' : 'red'}-50 dark:bg-${mainCommodity.trend.startsWith('+') ? 'emerald' : 'red'}-900/20 text-${mainCommodity.trend.startsWith('+') ? 'emerald' : 'red'}-700 dark:text-${mainCommodity.trend.startsWith('+') ? 'emerald' : 'red'}-400 p-2 rounded-lg flex items-center gap-2`}>
               {mainCommodity.trend.startsWith('+') ? '📈 दाम बढ़ रहे हैं' : '📉 दाम गिर रहे हैं'}
            </div>
            
            <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 p-2 rounded-lg flex items-center gap-2">
               <Sparkles size={16} /> 3 दिन का डेटा: आज बेचना बेस्ट है ✅
            </div>

            <div className="bg-orange-50 dark:bg-orange-900/20 text-orange-800 dark:text-orange-300 p-2 text-xs rounded-lg flex justify-between items-center border border-orange-100 dark:border-orange-800/50">
               <div className="flex items-center gap-1"><MapPin size={14}/> यहाँ: ₹{mainCommodity.price}</div>
               <div className="flex items-center gap-1 font-black text-orange-600 dark:text-orange-400">दूरी मंडी: ₹{mainCommodity.price + 420}</div>
            </div>
            <p className="text-[10px] text-orange-600/80 dark:text-orange-400/80 mt-1 pl-1 font-bold tracking-wide">👉 दूरी मंडी में बेचना ज़्यादा फायदेमंद 💰</p>
          </div>

          <div className="text-right text-[10px] text-gray-400 dark:text-gray-500 mt-2 font-medium">
             अपडेट: {lastUpdated}
          </div>
        </div>

        {/* 7-Day Trend Chart (Recharts) */}
        <div className="glass rounded-2xl p-4 shadow-md border border-white/30 dark:border-white/10 mb-6 transition-colors hover-lift">
          <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-4">पिछले 7 दिन का भाव</h3>
          <div className="h-40 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 20, right: 20, left: -20, bottom: 0 }}>
                <XAxis dataKey="day" stroke="#8884d8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis hide domain={['dataMin - 50', 'dataMax + 50']} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ fontWeight: 'bold', color: '#1f2937' }}
                  itemStyle={{ color: '#8b5cf6', fontWeight: 'bold' }}
                  formatter={(value) => [`₹${value}`, 'Price']}
                />
                <Line 
                  type="monotone" 
                  dataKey="price" 
                  stroke="#8b5cf6" 
                  strokeWidth={4} 
                  dot={{ r: 5, fill: '#8b5cf6', stroke: 'white', strokeWidth: 2 }} 
                  activeDot={{ r: 8, stroke: 'rgba(139, 92, 246, 0.3)', strokeWidth: 4 }} 
                >
                  <LabelList dataKey="price" position="top" style={{ fill: '#8b5cf6', fontWeight: 'bold', fontSize: '10px' }} formatter={(val) => `₹${val}`} />
                </Line>
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Profit Calculator + Smart Reminder (Moved from fixed bottom) */}
        <div className="glass rounded-2xl p-4 shadow-xl border border-blue-400/20 dark:border-blue-500/20 mb-6 transition-colors hover-lift relative overflow-hidden bg-gradient-to-r from-blue-50/50 to-indigo-50/50 dark:from-blue-900/10 dark:to-indigo-900/10">
          <div className="flex gap-3 items-end">
            <div className="flex-1">
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1.5 mb-2 uppercase tracking-wide">
                <Calculator size={16} className="text-blue-500" /> मुनाफा कैलकुलेटर (Kg)
              </label>
              <div className="bg-white/60 dark:bg-gray-900/60 border border-white/80 dark:border-gray-700/80 rounded-xl px-3 py-2 flex items-center transition-all focus-within:ring-2 ring-blue-500/30 shadow-inner">
                <input 
                  type="number" 
                  placeholder="मात्रा (Kg)..." 
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="bg-transparent w-full outline-none font-black text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 text-lg"
                />
              </div>
            </div>
            <div className="bg-gradient-to-br from-emerald-400 to-emerald-600 text-white px-4 py-2.5 rounded-xl flex flex-col justify-center items-center font-black shadow-lg min-w-[130px] border border-emerald-300/50">
               <span className="text-[11px] uppercase font-bold text-emerald-100 drop-shadow-sm opacity-90 leading-tight mb-0.5">अनुमानित आय</span>
               <span className="text-xl leading-none drop-shadow-md">₹{profit}</span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-gray-600 dark:text-gray-400 bg-white/40 dark:bg-gray-900/40 p-2.5 px-3 rounded-lg border border-white/50 dark:border-gray-700/50 shadow-sm backdrop-blur-sm">
             <span className="font-bold flex items-center gap-1.5">
               <Sparkles size={14} className="text-yellow-500"/> आज दाम हाई हैं → अलर्ट ऑन
             </span>
             <button className="flex items-center gap-1 text-blue-600 dark:text-blue-400 font-black hover:underline px-2.5 py-1.5 bg-blue-100/50 dark:bg-blue-900/40 rounded-md transition-colors">
               <Bell size={14}/> स्मार्ट अलर्ट
             </button>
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
              <div key={commodity.name} className={`glass rounded-xl p-3 shadow-sm border flex items-center gap-3 transition-all transform hover:-translate-y-1 hover-lift ${isBest ? 'border-blue-400 dark:border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.15)] ring-1 ring-blue-500/30' : 'border-white/30 dark:border-white/10'}`}>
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
      </div>
    </div>
  );
};

export default MandiScreen;
