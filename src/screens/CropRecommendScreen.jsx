import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Beaker, Sprout, Loader2, Info } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import api from '../services/api';

const CropRecommendScreen = () => {
  const navigate = useNavigate();
  const { language, user } = useAppContext();
  
  const [formData, setFormData] = useState({
    nitrogen: '',
    phosphorus: '',
    potassium: '',
    ph: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  
  const t_local = {
    title: language === 'hi' ? 'फसल सलाहकार (Crop Advisor)' : 'Crop Advisor',
    subtitle: language === 'hi' ? 'मिट्टी के आधार पर सर्वश्रेष्ठ फसल जानें' : 'Find top crops based on soil',
    nLabel: language === 'hi' ? 'नाइट्रोजन (N)' : 'Nitrogen (N)',
    pLabel: language === 'hi' ? 'फास्फोरस (P)' : 'Phosphorus (P)',
    kLabel: language === 'hi' ? 'पोटैशियम (K)' : 'Potassium (K)',
    phLabel: language === 'hi' ? 'पीएच स्तर (pH Level)' : 'pH Level',
    submit: language === 'hi' ? 'विश्लेषण करें' : 'Analyze Soil',
    analyzing: language === 'hi' ? 'विश्लेषण किया जा रहा है...' : 'Analyzing...',
    resultTitle: language === 'hi' ? 'अनुशंसित फसलें' : 'Recommended Crops',
    yield: language === 'hi' ? 'अनुमानित उपज' : 'Expected Yield',
    duration: language === 'hi' ? 'अवधि' : 'Duration',
    backBtn: language === 'hi' ? 'वापस जाएं' : 'Back'
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.nitrogen || !formData.phosphorus || !formData.potassium || !formData.ph) {
      alert(language === 'hi' ? 'कृपया सभी फ़ील्ड भरें।' : 'Please fill all fields.');
      return;
    }
    
    setLoading(true);
    setRecommendations(null);
    
    try {
      const response = await api.post('/api/crop-recommend', {
        ...formData,
        phone: user?.phone,
        city: user?.city,
        lang: language
      });
      
      if (response.data?.status === 'success') {
        setRecommendations(response.data.recommendations);
      } else {
        alert("Error getting recommendations. Please try again.");
      }
    } catch (error) {
      console.error(error);
      alert("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5EE] dark:bg-[#030712] pb-24 font-sans text-gray-800 dark:text-gray-200">
      <div className="bg-gradient-to-r from-emerald-600 to-green-700 px-4 pt-12 pb-6 md:pt-6 rounded-b-[40px] shadow-lg relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 hidden md:block" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }}></div>
        <div className="flex items-center justify-between mb-4 relative z-10 md:hidden">
          <button onClick={() => navigate('/dashboard')} className="p-2 bg-white/20 backdrop-blur rounded-full text-white">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-xl font-bold text-white">{t_local.title}</h1>
          <div className="w-10"></div>
        </div>
        <div className="relative z-10 hidden md:block mb-2">
            <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-white/90 hover:text-white transition group">
                 <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" /> {t_local.backBtn}
            </button>
        </div>
        
        <div className="md:mt-4 text-center relative z-10">
          <div className="inline-flex p-3 bg-white/20 backdrop-blur-xl rounded-full mb-3 shadow-inner">
            <Beaker className="w-8 h-8 text-white animate-pulse" />
          </div>
          <h1 className="text-white text-2xl font-bold hidden md:block">{t_local.title}</h1>
          <p className="text-green-50 text-sm mt-1 max-w-md mx-auto">{t_local.subtitle}</p>
        </div>
      </div>

      <div className="px-4 -mt-4 md:mt-6 relative z-20 max-w-2xl mx-auto">
        <form onSubmit={handleSubmit} className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-3xl p-5 shadow-xl border border-white/40 dark:border-gray-800 transition-all duration-300 hover:shadow-2xl">
            <div className="flex items-center gap-2 mb-4 text-emerald-700 dark:text-emerald-400">
                <Info size={16} />
                <p className="text-xs font-semibold uppercase tracking-wider">{language === 'hi' ? 'मिट्टी के पोषक तत्व' : 'Soil Nutrients'}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 ml-1">{t_local.nLabel}</label>
                <input required type="number" name="nitrogen" value={formData.nitrogen} onChange={handleInputChange} placeholder="e.g. 100" className="w-full bg-gray-50/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all shadow-inner" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 ml-1">{t_local.pLabel}</label>
                <input required type="number" name="phosphorus" value={formData.phosphorus} onChange={handleInputChange} placeholder="e.g. 50" className="w-full bg-gray-50/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all shadow-inner" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 ml-1">{t_local.kLabel}</label>
                <input required type="number" name="potassium" value={formData.potassium} onChange={handleInputChange} placeholder="e.g. 50" className="w-full bg-gray-50/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all shadow-inner" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 ml-1">{t_local.phLabel}</label>
                <input required type="number" step="0.1" name="ph" value={formData.ph} onChange={handleInputChange} placeholder="e.g. 6.5" className="w-full bg-gray-50/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all shadow-inner" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-emerald-600/30 transition-all duration-300 transform hover:-translate-y-1 active:translate-y-0 flex items-center justify-center gap-2 group disabled:opacity-70 disabled:hover:translate-y-0"
            >
              {loading ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> {t_local.analyzing}</>
              ) : (
                <><Sprout className="w-5 h-5 object-contain group-hover:rotate-12 transition-transform" /> {t_local.submit}</>
              )}
            </button>
        </form>

        {recommendations && (
          <div className="mt-8 animate-[fadeIn_0.5s_ease-out]">
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4 px-1">{t_local.resultTitle}</h2>
            <div className="space-y-4">
              {recommendations.map((rec, index) => (
                <div key={index} className="bg-white/90 dark:bg-gray-900 shadow-xl shadow-green-900/5 border border-emerald-100 dark:border-emerald-900/30 rounded-2xl p-5 overflow-hidden relative group hover:-translate-y-1 transition-all duration-300">
                    <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-emerald-500 to-green-600"></div>
                    <div className="absolute -right-6 -top-6 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all"></div>
                    
                    <div className="pl-3">
                        <div className="flex justify-between items-start mb-2">
                           <h3 className="font-bold text-xl text-emerald-800 dark:text-emerald-400 flex items-center gap-2">
                               {rec.name}
                           </h3>
                           <span className="bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 text-xs px-2.5 py-1 rounded-full font-bold">
                               Top {index + 1}
                           </span>
                        </div>
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 leading-relaxed">
                            {rec.reason}
                        </p>
                        
                        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                            <div>
                                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-0.5">{t_local.yield}</p>
                                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{rec.yield}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-0.5">{t_local.duration}</p>
                                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{rec.duration}</p>
                            </div>
                        </div>
                    </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CropRecommendScreen;
