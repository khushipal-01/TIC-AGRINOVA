import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import { PhoneCall, MessageCircle, Calendar, Star, MapPin, Award, CheckCircle2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const AgronomistScreen = () => {
  const { t } = useAppContext();
  const [activeTab, setActiveTab] = useState('experts');
  
  const agronomists = [
    {
      id: 1,
      name: "Dr. Rajesh Kumar",
      specialty: "Plant Pathology & Wheat",
      experience: "15 Years",
      rating: 4.9,
      reviews: 124,
      location: "Bhopal, MP",
      status: t('status_available') || "Available",
      image: "https://api.dicebear.com/7.x/initials/svg?seed=Rajesh+Kumar&backgroundColor=047857"
    },
    {
      id: 2,
      name: "Anjali Sharma",
      specialty: "Organic Farming & Soil Health",
      experience: "8 Years",
      rating: 4.7,
      reviews: 89,
      location: "Indore, MP",
      status: t('status_busy') || "In a session",
      image: "https://api.dicebear.com/7.x/initials/svg?seed=Anjali+Sharma&backgroundColor=0284c7"
    },
    {
      id: 3,
      name: "Dr. Vikram Singh",
      specialty: "Pest Management & Cotton",
      experience: "12 Years",
      rating: 4.8,
      reviews: 201,
      location: "Pune, MH",
      status: t('status_available') || "Available",
      image: "https://api.dicebear.com/7.x/initials/svg?seed=Vikram+Singh&backgroundColor=b45309"
    }
  ];

  return (
    <div className="flex flex-col h-full bg-[#F5F5EE] dark:bg-gray-950 transition-colors">
      <Navbar title={t('agronomist_panel') || "Agronomist"} />
      
      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6 pb-24 md:pb-6">
        <div className="max-w-4xl mx-auto space-y-6">
          
          <div className="bg-gradient-to-r from-green-600 to-green-400 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
            <div className="absolute -bottom-10 -right-10 opacity-20">
              <Award size={160} />
            </div>
            <div className="relative z-10 w-3/4">
              <h2 className="text-2xl font-black mb-2">{t('agro_title') || "Discuss with Top Experts"}</h2>
              <p className="text-sm text-green-50 mb-4 tracking-wide leading-relaxed">
                {t('agro_desc') || "Connect with certified agronomists and solve your farm-related issues in real-time through voice, chat, or farm visit bookings."}
              </p>
              <button className="bg-white text-green-700 font-bold py-2 px-5 rounded-full text-sm shadow-md hover:scale-105 transition-transform">
                {t('find_expert') || "Find Expert Matches"}
              </button>
            </div>
          </div>

          <div className="flex gap-2 p-1 bg-gray-200/50 dark:bg-gray-800/50 rounded-2xl w-full max-w-sm">
            <button 
              onClick={() => setActiveTab('experts')}
              className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'experts' 
                ? 'bg-white dark:bg-gray-700 text-green-600 dark:text-green-400 shadow-sm' 
                : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              {t('list_experts') || "List of Experts"}
            </button>
            <button 
              onClick={() => setActiveTab('appointments')}
              className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'appointments' 
                ? 'bg-white dark:bg-gray-700 text-green-600 dark:text-green-400 shadow-sm' 
                : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              {t('my_appointments') || "My Appointments"}
            </button>
          </div>

          {activeTab === 'experts' ? (
            <div className="space-y-4">
              {agronomists.map((pro) => (
                <div key={pro.id} className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row gap-5">
                  <div className="flex flex-row sm:flex-col items-center sm:items-start gap-4 sm:w-1/4 shrink-0">
                    <img src={pro.image} alt={pro.name} className="w-20 h-20 rounded-2xl object-cover shadow-sm bg-gray-100" />
                    <div>
                      <h3 className="font-extrabold text-gray-800 dark:text-gray-100 sm:hidden block">{pro.name}</h3>
                      <div className="flex items-center gap-1 bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 px-2 py-1 rounded-lg text-xs font-bold mt-1 inline-flex">
                        <Star size={12} fill="currentColor" /> {pro.rating} ({pro.reviews})
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <h3 className="font-black text-xl text-gray-800 dark:text-gray-100 hidden sm:block">{pro.name}</h3>
                        <span className={`text-[10px] font-black px-2 py-1 rounded-full flex items-center gap-1 ${pro.status === t('status_available') || pro.status === 'Available' ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-400' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-400'}`}>
                          {(pro.status === t('status_available') || pro.status === 'Available') && <div className="w-1.5 h-1.5 rounded-full bg-green-500 mr-0.5"></div>}
                          {pro.status}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-primary dark:text-accent mt-0.5">{pro.specialty}</p>
                      
                      <div className="flex gap-4 mt-3 text-xs font-medium text-gray-500 dark:text-gray-400">
                         <span className="flex items-center gap-1"><Award size={14} className="text-gray-400" /> {pro.experience} {t('exp_years') || "Exp"}</span>
                         <span className="flex items-center gap-1"><MapPin size={14} className="text-gray-400" /> {pro.location}</span>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                      <button className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors shadow-sm text-sm">
                         <PhoneCall size={16} /> {t('call_now') || "Call Now"}
                      </button>
                      <button className="flex-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors text-sm">
                         <MessageCircle size={16} /> {t('chat') || "Chat"}
                      </button>
                      <button className="flex-1 bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 hover:bg-orange-100 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors text-sm">
                         <Calendar size={16} /> {t('book_visit') || "Book"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800">
              <Calendar size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
              <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">{t('no_appt') || "No appointments yet"}</h3>
              <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm max-w-xs mx-auto">{t('no_appt_desc') || "You haven't scheduled any upcoming visits or calls with agronomists."}</p>
            </div>
          )}
          
        </div>
      </div>
    </div>
  );
};

export default AgronomistScreen;
