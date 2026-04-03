import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { 
  CloudSun, Sun, MapPin, 
  Leaf, Mic, QrCode, TrendingUp, BellRing, ChevronRight, CheckCircle2, Factory, FileText, Droplets, Users, Activity
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const API_BASE = window.location.origin.includes('localhost') ? 'http://localhost:8000' : '';

const DashboardScreen = () => {
  const navigate = useNavigate();
  const { t, language, userProfile } = useAppContext();
  
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  // We rely on userProfile from context, but context loads from localStorage.
  // We can just grab it straight from localStorage here for safety.
  const session = JSON.parse(localStorage.getItem('khetProfileDetails') || 'null');

  useEffect(() => {
    if (!session || !session.phone) {
      navigate('/login');
      return;
    }

    const fetchDashboard = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/api/dashboard/${session.phone}?lang=${language}`);
        if(res.ok) {
          const data = await res.json();
          setDashboardData(data);
        }
      } catch(e) {
        console.error(e);
      }
      setLoading(false);
    };

    fetchDashboard();
  }, [navigate, language]);

  const quickActions = [
    { icon: <Mic size={32} />, label: t('voice'), color: 'bg-green-100 text-green-700', path: '/voice' },
    { icon: <Leaf size={32} />, label: t('disease'), color: 'bg-red-100 text-red-700', path: '/disease' },
    { icon: <Users size={32} />, label: t('agronomist_panel') || 'Agronomist', color: 'bg-blue-100 text-blue-700', path: '/agronomist' },
    { icon: <TrendingUp size={32} />, label: t('mandi'), color: 'bg-orange-100 text-orange-700', path: '/mandi' }
  ];

  return (
    <div className="flex flex-col h-full transition-colors">
      <Navbar title={session ? `नमस्ते, ${session.name.split(' ')[0]}` : 'Dashboard'} />
      
      {/* Scrollable Content inside max-width container for desktop scaling */}
      <div className="flex-1 w-full">
        <div className="max-w-7xl mx-auto p-4 md:p-6 w-full space-y-6">

          {/* Top Hero Layout: Profile + Weather side-by-side on desktop */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
            
            {/* User Info Card */}
            <div className="bg-[#1A6B3C] rounded-[32px] p-6 text-white relative overflow-hidden shadow-lg h-full flex flex-col justify-between">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-bl-full pointer-events-none"></div>
              <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-black/10 rounded-tr-full pointer-events-none"></div>
              
              <div className="relative z-10 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-sm font-bold text-green-200 uppercase tracking-wider mb-1">आपकी प्रोफाइल</h2>
                    <h1 className="text-3xl font-black">{session?.name}</h1>
                  </div>
                  <div className="bg-white/20 px-3 py-1.5 rounded-full flex items-center gap-1 backdrop-blur-sm">
                    <MapPin size={14} className="text-green-100" />
                    <span className="text-xs font-bold">{session?.village}</span>
                  </div>
                </div>

                <div className="flex gap-4 pt-4 border-t border-green-700/50">
                  <div>
                    <p className="text-[10px] text-green-300 font-bold uppercase">फसल</p>
                    <p className="font-bold text-lg">{session?.crop}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-green-300 font-bold uppercase">खेत</p>
                    <p className="font-bold text-lg">{session?.land}</p>
                  </div>
                  <div className="ml-auto text-right">
                    <p className="text-[10px] text-green-300 font-bold uppercase">आय / मुनाफा</p>
                    <p className="font-black text-lg text-yellow-300">₹{session?.income} / ₹{session?.profit}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Dynamic Weather Card */}
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-[32px] p-6 text-white shadow-lg relative overflow-hidden h-full flex justify-between items-center">
              <div className="absolute inset-0 bg-white/5 backdrop-blur-sm"></div>
              
              <div className="relative z-10 w-full mb-2">
                <div className="flex justify-between items-center mb-4">
                  <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm flex items-center gap-1">
                     <MapPin size={12}/> {dashboardData?.weather?.city || 'loading...'}
                  </span>
                  <span className="font-bold text-sm bg-black/20 px-3 py-1 rounded-full">मौसम का पूर्वानुमान</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <CloudSun size={54} className="text-yellow-300 drop-shadow-md" />
                    <div>
                      <h1 className="text-5xl font-black drop-shadow-lg leading-tight tracking-tighter">
                        {dashboardData?.weather?.current_temp || '--'}°C
                      </h1>
                    </div>
                  </div>
                  
                  <div className="flex gap-3 text-center opacity-90">
                    {dashboardData?.weather?.forecast?.map((day, i) => (
                      <div key={i} className="bg-white/10 p-2 rounded-2xl min-w-[50px] shadow-sm backdrop-blur-md border border-white/10">
                        <p className="text-[10px] font-bold uppercase mb-1">{day.day}</p>
                        <p className="text-lg">{day.icon}</p>
                        <p className="font-bold text-sm mt-1">{day.temp}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Quick Actions Grid (Changes columns based on screen size) */}
          <div>
            <h3 className="font-black text-gray-800 dark:text-gray-100 text-lg mb-3 px-2 flex items-center gap-2">
              <Factory size={20} className="text-primary dark:text-accent"/> त्वरित सेवाएं
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {quickActions.map((action, i) => (
                <button 
                  key={i}
                  onClick={() => navigate(action.path)}
                  className="bg-white dark:bg-gray-800 rounded-[28px] p-5 flex flex-col items-center justify-center gap-3 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all transform hover:-translate-y-1 group"
                >
                  <div className={`p-4 rounded-[20px] ${action.color} group-hover:scale-110 transition-transform`}>
                    {action.icon}
                  </div>
                  <span className="font-bold text-gray-700 dark:text-gray-200">{action.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* AI Score Card */}
          <div className="bg-gradient-to-br from-indigo-900 to-purple-900 rounded-[32px] p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/20 rounded-full blur-2xl"></div>
            
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex-1 text-center md:text-left">
                <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-full text-xs font-bold text-purple-200 uppercase tracking-wider mb-3 backdrop-blur-md">
                  <Activity size={14} /> Farm Health Status
                </div>
                <h3 className="text-2xl md:text-3xl font-black mb-2 text-white">AI Farm Scorecard</h3>
                <p className="text-purple-200 text-sm md:text-base mb-4 max-w-md">Your automated farm evaluation is based on recent soil patterns, weather data, and crop scans.</p>
                <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                   <span className="bg-white/10 px-3 py-1 rounded-xl text-xs font-semibold backdrop-blur-sm">Soil Moisture: Optimal</span>
                   <span className="bg-white/10 px-3 py-1 rounded-xl text-xs font-semibold backdrop-blur-sm">Pest Risk: Low</span>
                   <span className="bg-white/10 px-3 py-1 rounded-xl text-xs font-semibold backdrop-blur-sm">Growth: Track</span>
                </div>
              </div>
              
              <div className="shrink-0 flex items-center justify-center">
                 <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border-4 border-emerald-400 p-2 shadow-[0_0_30px_rgba(52,211,153,0.3)] flex flex-col justify-center items-center relative">
                    <div className="absolute -top-2 bg-emerald-500 text-white text-[10px] uppercase font-bold py-0.5 px-2 rounded-full shadow-lg">Excellent</div>
                    <span className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-emerald-300 to-emerald-500">94</span>
                    <span className="text-xs text-emerald-200 font-bold uppercase mt-1">/ 100</span>
                 </div>
              </div>
            </div>
          </div>

          {/* 5-Day Weather Forecast Graph */}
          {dashboardData?.weather?.graphData && dashboardData.weather.graphData.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-[32px] p-5 md:p-7 shadow-sm border border-gray-100 dark:border-gray-700 transition-colors">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-black text-gray-800 dark:text-gray-100 text-lg flex items-center gap-2">
                  <TrendingUp size={20} className="text-blue-500" /> 
                  {language === 'en' ? '5-Day Temperature Trend' : 'तापमान पूर्वानुमान (5-दिन)'}
                </h3>
              </div>
              <div className="h-48 w-full mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dashboardData.weather.graphData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" stroke="#8884d8" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis hide domain={['dataMin - 2', 'dataMax + 2']} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      labelStyle={{ fontWeight: 'bold', color: '#1f2937' }}
                      itemStyle={{ color: '#3b82f6', fontWeight: 'bold' }}
                      formatter={(value) => [`${value}°C`, 'Temp']}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="temp" 
                      stroke="#3b82f6" 
                      strokeWidth={4} 
                      dot={{ r: 5, fill: '#3b82f6', stroke: 'white', strokeWidth: 2 }} 
                      activeDot={{ r: 8, stroke: 'rgba(59, 130, 246, 0.3)', strokeWidth: 4 }} 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Exclusive 'योजनाएं' (Schemes) Grand Section for Desktop + Mobile */}
          <div className="bg-gradient-to-r from-orange-100 dark:from-orange-900/40 to-yellow-50 dark:to-yellow-900/10 border-l-4 border-orange-500 rounded-2xl p-5 shadow-sm relative overflow-hidden flex flex-col sm:flex-row justify-between items-center gap-4 cursor-pointer hover:shadow-md transition-all" onClick={() => navigate('/schemes')}>
            {/* Background design */}
            <FileText className="absolute -right-6 -bottom-6 text-orange-200 dark:text-orange-500/20 opacity-50" size={120} />
            
            <div className="relative z-10 w-full sm:w-auto text-left">
              <span className="bg-orange-500 text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider mb-2 inline-block">Special Access</span>
              <h3 className="text-xl md:text-2xl font-black text-orange-900 dark:text-orange-300 mb-1">सरकारी योजनाएं (Schemes)</h3>
              <p className="text-orange-800 dark:text-orange-400 text-sm font-medium pr-10 md:pr-0">PM-KISAN, PMFBY एवं KCC में आपका स्टेटस चेक करें और नए लाभ उठाएं।</p>
            </div>
            
            <button className="relative z-10 bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 px-6 rounded-xl flex items-center gap-2 transition-colors w-full sm:w-auto justify-center flex-shrink-0 shadow-md">
               अभी चेक करें <ChevronRight size={18} />
            </button>
          </div>

          {/* Dynamic Feed (Alerts & Tasks) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
            
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-5 md:p-7 shadow-sm border border-gray-100 dark:border-gray-700 transition-colors">
               <div className="flex justify-between items-center mb-5">
                 <h3 className="font-black text-gray-800 dark:text-gray-100 text-lg flex items-center gap-2">
                   <BellRing size={20} className="text-red-500"/> महत्वपूर्ण अलर्ट
                 </h3>
                 <span className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs font-bold px-2 py-1 rounded-full">{dashboardData?.alerts?.length || 0} New</span>
               </div>
               
               <div className="space-y-3">
                  {!loading && dashboardData?.alerts?.map(alert => (
                    <div key={alert.id} className="p-4 rounded-2xl border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 flex items-start gap-4">
                       <div className="bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 p-2 rounded-xl mt-1 shrink-0">
                          <Droplets size={20} />
                       </div>
                       <div>
                         <h4 className="font-bold text-gray-800 dark:text-gray-100">{alert.title}</h4>
                         <p className="text-sm text-gray-600 dark:text-gray-400 leading-tight mt-1">{alert.description}</p>
                       </div>
                    </div>
                  ))}
               </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-3xl p-5 md:p-7 shadow-sm border border-gray-100 dark:border-gray-700 transition-colors">
               <h3 className="font-black text-gray-800 dark:text-gray-100 text-lg flex items-center gap-2 mb-5">
                   <CheckCircle2 size={20} className="text-blue-500"/> आगामी कार्य
               </h3>
               
               <div className="space-y-4">
                  {!loading && dashboardData?.tasks?.map(task => (
                    <div key={task.id} className="flex gap-4 items-start relative pb-4 border-b border-gray-50 dark:border-gray-700 last:border-0 last:pb-0">
                      <div className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center flex-shrink-0 ${task.urgency === 'Urgent' ? 'bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400' : 'bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-300'}`}>
                        <span className="text-[10px] font-bold uppercase">{task.date.split(' ')[0]}</span>
                        <span className="text-lg font-black leading-none">{task.date.split(' ')[1] || '!'}</span>
                      </div>
                      <div className="mt-1">
                        <h4 className="font-bold text-gray-800 dark:text-gray-100 text-base">{task.title}</h4>
                        <p className="text-gray-500 dark:text-gray-400 text-xs md:text-sm mt-0.5">{task.desc}</p>
                      </div>
                    </div>
                  ))}
               </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};

export default DashboardScreen;
