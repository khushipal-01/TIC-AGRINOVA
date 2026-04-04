import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { useAppContext } from '../context/AppContext';
import { ShoppingCart, Star, ShieldCheck, MapPin, Truck, Building2, Store, CheckCircle, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { sendSystemNotification } from '../utils/notifications';

const API_BASE = window.location.origin.includes('localhost') ? 'http://localhost:8000' : 'https://khet-sathi.onrender.com';

const StoreScreen = () => {
  const { t, language } = useAppContext();
  const navigate = useNavigate();

  const [ads, setAds] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [verified, setVerified] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [buyingProduct, setBuyingProduct] = useState(null);
  const [buyOption, setBuyOption] = useState('company'); 
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  useEffect(() => {
     fetchStoreData();
  }, [language]);

  const fetchStoreData = async () => {
     setLoading(true);
     try {
       const [adsRes, featRes, verRes] = await Promise.all([
         fetch(`${API_BASE}/api/revenue/ads?lang=${language}`),
         fetch(`${API_BASE}/api/revenue/b2b/featured-products?lang=${language}`),
         fetch(`${API_BASE}/api/revenue/b2b/verified-products?lang=${language}`)
       ]);
       
       if(adsRes.ok) {
           const aData = await adsRes.json();
           setAds(aData.ads || []);
       }
       if(featRes.ok) {
           const fData = await featRes.json();
           setFeatured(fData.featured_products || []);
       }
       if(verRes.ok) {
           const vData = await verRes.json();
           setVerified(vData.verified_products || []);
       }
     } catch(err) {
       console.error("Failed to load store data", err);
       // Fallbacks if backend is totally unreachable
       setAds([{ "id": "ad_1", "title": "SuperGrow Fertilizer", "brand": "AgroPlus", "sponsored": true }]);
       setFeatured([{ "id": "fp_1", "name": "Premium Seeds", "price": 1200, "company": "SeedCo" }]);
       setVerified([{ "id": "vp_1", "name": "Organic Pesticide", "price": 850, "trust_badge": true }]);
     }
     setLoading(false);
  };

  const handleBuyClick = (product) => {
     setBuyingProduct(product);
     setBuyOption('company');
  };

  const handleConfirmOrder = async () => {
     setIsProcessing(true);
     const sessionStr = localStorage.getItem('khetProfileDetails');
     const session = sessionStr ? JSON.parse(sessionStr) : null;
     const userId = session?.id || "guest_" + Math.random().toString(36).substring(7);

     try {
       // 1. Add to cart
       await fetch(`${API_BASE}/api/revenue/cart`, {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({ userId, productId: buyingProduct.id, price: buyingProduct.price || 500 })
       });

       // 2. Select option
       await fetch(`${API_BASE}/api/revenue/buy-options`, {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({ userId, selectedOption: buyOption })
       });

       // 3. Place order (revenue generated!)
       const orderRes = await fetch(`${API_BASE}/api/revenue/orders`, {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({ userId })
       });

       if(orderRes.ok) {
           setOrderSuccess(true);
           sendSystemNotification(t('order_confirmed'), {
             body: `${buyingProduct.name} ordered successfully.`
           });
       }
     } catch(error) {
       console.error("Order failed:", error);
       alert("Order could not be processed due to server error.");
     }
     setIsProcessing(false);
  };

  const closeDialogs = () => {
     setBuyingProduct(null);
     setOrderSuccess(false);
  };

  return (
    <div className="flex flex-col h-full bg-[#F5F5EE] dark:bg-[#0B1120] min-h-screen relative transition-all duration-500 pb-24">
      <Navbar title={t('store') || 'KhetSaathi Bazaar'} />

      {loading ? (
        <div className="flex items-center justify-center p-10 animate-pulse text-green-700 font-bold">
           {t('loading_market')}
        </div>
      ) : (
        <div className="p-4 space-y-6 overflow-y-auto animate-fade-in-up">
           
           {/* Ads Section */}
           {ads.length > 0 && (
             <div className="space-y-3">
               <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest px-1">{t('sponsored_ads')}</h3>
               <div className="flex overflow-x-auto gap-3 pb-2 hide-scrollbar snap-x">
                 {ads.map(ad => (
                   <div key={ad.id} className="min-w-[280px] bg-gradient-to-br from-blue-600 to-indigo-800 rounded-3xl p-5 text-white shadow-lg snap-center relative overflow-hidden flex flex-col justify-between hover-lift">
                      <div className="absolute top-0 right-0 bg-yellow-400 text-yellow-900 text-[10px] font-black px-3 py-1 rounded-bl-xl tracking-wider">AD</div>
                      <div>
                        <h4 className="font-black text-xl mb-1">{ad.brand}</h4>
                        <p className="text-sm text-blue-100 font-medium leading-tight">{ad.title || ad.description}</p>
                      </div>
                      <button className="mt-4 bg-white text-indigo-900 px-4 py-2 rounded-xl text-sm font-black w-max flex items-center gap-1 shadow-sm">
                        {t('view_offer')} <ChevronRight size={16} />
                      </button>
                   </div>
                 ))}
               </div>
             </div>
           )}

           {/* Featured B2B Products */}
           {featured.length > 0 && (
             <div className="space-y-3">
               <h3 className="text-sm font-black text-gray-800 dark:text-gray-200 px-1 flex items-center gap-2">
                  <Star size={18} className="text-yellow-500 fill-yellow-500" /> {t('featured_products')}
               </h3>
               <div className="grid grid-cols-2 gap-3">
                 {featured.map(prod => (
                   <div key={prod.id} className="bg-white dark:bg-gray-900 rounded-2xl p-4 shadow-sm border border-yellow-200/50 dark:border-yellow-900/30 flex flex-col justify-between hover-lift">
                      <div>
                         <div className="text-xs font-bold text-gray-400 mb-1">{prod.company}</div>
                         <h4 className="font-bold text-gray-800 dark:text-gray-100 leading-tight mb-2">{prod.name}</h4>
                         <div className="text-lg font-black text-green-700 dark:text-green-400">₹{prod.price}</div>
                      </div>
                      <button 
                        onClick={() => handleBuyClick(prod)}
                        className="mt-3 w-full bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400 py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-1 hover:bg-green-100 transition-colors"
                      >
                         <ShoppingCart size={16} /> {t('buy')}
                      </button>
                   </div>
                 ))}
               </div>
             </div>
           )}

           {/* Verified Products */}
           {verified.length > 0 && (
             <div className="space-y-3">
               <h3 className="text-sm font-black text-gray-800 dark:text-gray-200 px-1 flex items-center gap-2 mt-4">
                  <ShieldCheck size={18} className="text-green-500" /> {t('trusted_products')}
               </h3>
               <div className="flex flex-col gap-3">
                 {verified.map(prod => (
                   <div key={prod.id} className="bg-white dark:bg-gray-900 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-white/5 flex justify-between items-center hover-lift">
                      <div className="flex items-center gap-3">
                         <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-full flex items-center justify-center">
                            <ShieldCheck size={24} />
                         </div>
                         <div>
                           <h4 className="font-bold text-gray-800 dark:text-gray-100">{prod.name}</h4>
                           <div className="text-sm font-black text-gray-500">₹{prod.price}</div>
                         </div>
                      </div>
                      <button 
                        onClick={() => handleBuyClick(prod)}
                        className="bg-[#1A6B3C] text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md hover:bg-[#12502a] transition-colors"
                      >
                         {t('buy')}
                      </button>
                   </div>
                 ))}
               </div>
             </div>
           )}

        </div>
      )}

      {/* Buy Options Modal */}
      {buyingProduct && !orderSuccess && (
         <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-[100] flex items-end sm:items-center justify-center animate-fade-in">
            <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur border border-white/20 dark:border-white/10 w-full sm:w-96 rounded-t-3xl sm:rounded-3xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.5)] animate-slide-up">
               <div className="flex justify-between items-center mb-4">
                 <h2 className="text-xl font-black text-gray-800 dark:text-gray-100">{t('order_select')}</h2>
                 <button onClick={closeDialogs} className="text-gray-400 bg-gray-100 w-8 h-8 rounded-full font-bold">✕</button>
               </div>

               <div className="mb-4 bg-gray-50 dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
                  <h3 className="font-bold text-gray-800 dark:text-white">{buyingProduct.name}</h3>
                  <p className="text-green-600 font-black text-lg">₹{buyingProduct.price}</p>
               </div>

               <div className="space-y-3 mb-6">
                  <label className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${buyOption === 'company' ? 'border-[#1A6B3C] bg-green-50 dark:bg-green-900/40' : 'border-gray-200 dark:border-gray-700'}`}>
                     <input type="radio" checked={buyOption === 'company'} onChange={() => setBuyOption('company')} className="hidden" />
                     <Building2 size={24} className={buyOption === 'company' ? 'text-[#1A6B3C]' : 'text-gray-400'} />
                     <div>
                       <div className="font-bold dark:text-gray-200">{t('order_direct')}</div>
                     </div>
                  </label>
                  
                  <label className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${buyOption === 'partner' ? 'border-[#1A6B3C] bg-green-50 dark:bg-green-900/40' : 'border-gray-200 dark:border-gray-700'}`}>
                     <input type="radio" checked={buyOption === 'partner'} onChange={() => setBuyOption('partner')} className="hidden" />
                     <Truck size={24} className={buyOption === 'partner' ? 'text-[#1A6B3C]' : 'text-gray-400'} />
                     <div>
                       <div className="font-bold dark:text-gray-200">{t('order_partner')}</div>
                     </div>
                  </label>

                  <label className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${buyOption === 'nearby_store' ? 'border-[#1A6B3C] bg-green-50 dark:bg-green-900/40' : 'border-gray-200 dark:border-gray-700'}`}>
                     <input type="radio" checked={buyOption === 'nearby_store'} onChange={() => setBuyOption('nearby_store')} className="hidden" />
                     <Store size={24} className={buyOption === 'nearby_store' ? 'text-[#1A6B3C]' : 'text-gray-400'} />
                     <div>
                       <div className="font-bold dark:text-gray-200">{t('order_store')}</div>
                     </div>
                  </label>
               </div>

               <button 
                 onClick={handleConfirmOrder} 
                 disabled={isProcessing}
                 className="w-full bg-[#1A6B3C] text-white py-4 rounded-xl font-bold text-lg shadow-lg disabled:opacity-70 transition-all hover:bg-[#15532d]"
               >
                 {isProcessing ? t('processing') : t('place_order')}
               </button>
            </div>
         </div>
      )}

      {/* Success Modal */}
      {orderSuccess && (
         <div className="fixed inset-0 bg-[#1A6B3C]/95 backdrop-blur-md z-[100] flex items-center justify-center px-4 animate-fade-in p-6 text-center">
            <div className="w-full max-w-sm">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl scale-in">
                    <CheckCircle size={48} className="text-[#1A6B3C]" />
                </div>
                <h2 className="text-3xl font-black text-white mb-2">{t('order_confirmed')}</h2>
                <p className="text-green-100 mb-8 max-w-xs mx-auto">Your order for <b className="text-white">{buyingProduct?.name}</b> was placed successfully via <b>{buyOption.replace('_', ' ').toUpperCase()}</b>.</p>
                <div className="bg-white/10 rounded-2xl p-4 mb-8 border border-white/20">
                   <p className="text-xs text-green-200 uppercase tracking-widest font-bold mb-1">Commission Earned Internally</p>
                   <p className="text-xl text-yellow-300 font-black font-mono">+10% (via orders API)</p>
                </div>
                <button 
                  onClick={closeDialogs}
                  className="w-full bg-white text-[#1A6B3C] py-4 rounded-xl font-black text-lg shadow-xl hover:scale-105 transition-transform"
                >
                  {t('return_bazaar')}
                </button>
            </div>
         </div>
      )}

    </div>
  );
};

export default StoreScreen;
