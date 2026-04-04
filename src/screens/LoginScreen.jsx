import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Leaf, Phone, ArrowRight, CheckCircle2, Lock, User, MapPin, IndianRupee, Sprout } from 'lucide-react';

// Using relative API path (mapped via Vite or Render) or fallback to localhost during dev
const API_BASE = window.location.origin.includes('localhost') ? 'http://localhost:8000' : 'https://khet-sathi.onrender.com';

const LoginScreen = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState('phone'); 
  
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [isReturningUser, setIsReturningUser] = useState(false);
  const [savedUser, setSavedUser] = useState(null);

  const [profile, setProfile] = useState({ 
    name: '', village: '', city: '', state: 'मध्य प्रदेश', 
    crop: '', land: '', lastCrop: '', income: '', profit: '' 
  });
  
  const [error, setError] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Read from localStorage to see if user had already signed in locally
    const storedStr = localStorage.getItem('khetProfileDetails');
    if (storedStr) {
      const parsed = JSON.parse(storedStr);
      if (parsed.phone && parsed.password) {
        setSavedUser(parsed);
      }
    }
  }, []);

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handlePhoneSubmit = async (e) => {
    e.preventDefault();
    if (phone.length === 10) {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/api/auth/check/${phone}`);
        const data = await res.json();
        
        if (data.exists) {
           setSavedUser({ name: data.name, phone: phone });
           setIsReturningUser(true);
           setStep('password');
        } else {
           setIsReturningUser(false);
           setStep('otp');
           triggerToast('OTP भेजा गया! Demo के लिए 1234 डालें');
        }
      } catch (err) {
        console.error("Check user failed fallback:", err);
        if (savedUser && savedUser.phone === phone) {
          setIsReturningUser(true);
          setStep('password');
        } else {
          setIsReturningUser(false);
          setStep('otp');
          triggerToast('OTP भेजा गया! Demo के लिए 1234 डालें');
        }
      }
      setLoading(false);
      setError('');
    } else {
      setError('कृपया सही मोबाइल नंबर डालें (10 अंक)');
    }
  };

  const handleOtpSubmit = (e) => {
    e.preventDefault();
    if (otp === '1234') {
      setStep('create_password');
      setError('');
    } else {
      setError('गलत OTP। Demo के लिए 1234 डालें।');
    }
  };

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, password })
      });
      const data = await res.json();
      if(res.ok) {
         localStorage.setItem('khetProfileDetails', JSON.stringify(data.user));
         navigate('/dashboard');
      } else {
         setError(data.detail || 'गलत पासवर्ड।');
      }
    } catch(err) {
      setError('सर्वर से संपर्क नहीं हो पाया।');
    }
    setLoading(false);
  };

  const handleCreatePassword = (e) => {
    e.preventDefault();
    if (password.length >= 4 && password === confirmPassword) {
      setStep('profile');
      setError('');
    } else {
      setError('पासवर्ड कम से कम 4 अक्षरों का होना चाहिए और मैच होना चाहिए।');
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if(profile.name.trim() && profile.village.trim() && profile.land.trim()) {
      setLoading(true);
      const fullProfile = { ...profile, phone, password };
      try {
        const res = await fetch(`${API_BASE}/api/auth/register`, {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify(fullProfile)
        });
        const data = await res.json();
        if(res.ok) {
           localStorage.setItem('khetProfileDetails', JSON.stringify(data.user));
           navigate('/dashboard');
        } else {
           setError(data.detail || 'रजिस्ट्रेशन फेल हो गया।');
        }
      } catch(err) {
         setError('सर्वर एरर।');
      }
      setLoading(false);
    } else {
      setError('कृपया सभी जरूरी जानकारी भरें (नाम, गाँव, खेत का आकार)');
    }
  };

  return (
    <div className="min-h-screen bg-theme-main flex flex-col items-center justify-center p-4 sm:p-6 relative pb-10">
      <div className="absolute inset-0 bg-theme-overlay"></div>
      
      {/* Toast Notification */}
      <div className="relative z-10 w-full flex flex-col items-center justify-center">
      {showToast && (
        <div className="absolute top-12 z-50 left-1/2 -translate-x-1/2 bg-[#1A6B3C] text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 animate-bounce w-max">
          <CheckCircle2 size={18} className="text-[#52C47A]" />
          <span className="text-sm font-medium">{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="w-full max-w-xl mx-auto flex items-center justify-center mb-8 gap-3 mt-4">
        <div className="bg-[#1A6B3C] p-2 rounded-xl shadow-lg">
          <Leaf className="text-white" size={28} />
        </div>
        <h1 className="text-4xl font-black text-white tracking-wide drop-shadow-md">KhetSaathi</h1>
      </div>

      <div className="w-full max-w-xl mx-auto glass rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden animate-fade-scale">
        {step === 'phone' && (
          <form onSubmit={handlePhoneSubmit} className="w-full animate-fade-in-up">
            <h2 className="text-2xl font-black text-[#1C2B1A] mb-2">लॉगिन / रजिस्टर</h2>
            <p className="text-gray-500 mb-8 text-sm font-medium">अपने मोबाइल नंबर से शुरू करें</p>
            <div className="mb-6">
              <label className="block text-sm font-bold text-gray-700 mb-2">मोबाइल नंबर</label>
              <div className="flex border-2 border-gray-200 rounded-xl overflow-hidden focus-within:border-[#1A6B3C] transition-colors bg-gray-50">
                <div className="bg-gray-100 px-4 py-4 flex items-center justify-center border-r-2 border-gray-200 font-bold text-gray-600">
                  +91
                </div>
                <input
                  type="tel"
                  maxLength="10"
                  className="w-full bg-transparent px-4 py-4 outline-none text-lg text-gray-900 tracking-widest font-bold"
                  placeholder="9876543210"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value.replace(/\D/g, ''));
                    setError('');
                  }}
                  autoFocus
                />
              </div>
              {error && <p className="text-red-500 text-xs mt-2 font-bold flex items-center gap-1">⚠️ {error}</p>}
            </div>
            <button
              type="submit"
              disabled={phone.length !== 10 || loading}
              className="w-full bg-[#1A6B3C] text-white text-lg font-bold py-4 rounded-xl shadow-md disabled:bg-gray-300 disabled:text-gray-500 transition-all flex items-center justify-center gap-2 transform hover:bg-[#155a30]"
            >
              {loading ? 'कृपया प्रतीक्षा करें...' : 'आगे बढ़ें'}
              {!loading && <ArrowRight size={20} />}
            </button>
          </form>
        )}

        {step === 'otp' && (
          <form onSubmit={handleOtpSubmit} className="w-full animate-fade-in-up">
            <h2 className="text-2xl font-black text-[#1C2B1A] mb-2">OTP दर्ज करें</h2>
            <p className="text-gray-500 mb-8 text-sm font-medium">+91 {phone} पर भेजा गया</p>
            
            <div className="mb-6">
              <input
                type="text"
                maxLength="4"
                className="w-full border-2 border-[#1A6B3C] rounded-xl px-4 py-4 outline-none text-center text-3xl tracking-[1em] font-black bg-[#F5F5EE] text-[#1A6B3C]"
                placeholder="----"
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value.replace(/\D/g, ''));
                  setError('');
                }}
                autoFocus
              />
              {error && <p className="text-red-500 text-xs mt-2 text-center font-bold">⚠️ {error}</p>}
              <button 
                type="button" 
                onClick={() => setStep('phone')}
                className="text-[#C4521A] font-bold text-sm mt-4 w-full text-center underline"
              >
                नंबर बदलें?
              </button>
            </div>
            <button
              type="submit"
              disabled={otp.length !== 4}
              className="w-full bg-[#1A6B3C] text-white text-lg font-bold py-4 rounded-xl shadow-md disabled:bg-gray-300 transition-all hover:bg-[#155a30]"
            >
              Verify OTP
            </button>
          </form>
        )}

        {step === 'password' && (
          <form onSubmit={handlePasswordLogin} className="w-full animate-fade-in-up">
            <h2 className="text-2xl font-black text-[#1C2B1A] mb-2">वापसी पर स्वागत है!</h2>
            <p className="text-[#1A6B3C] mb-8 text-sm font-bold flex items-center gap-1">
              <User size={16}/> {savedUser?.name}
            </p>
            <div className="mb-6">
              <label className="block text-sm font-bold text-gray-700 mb-2">अपना पासवर्ड डालें</label>
              <div className="flex border-2 border-gray-200 rounded-xl overflow-hidden focus-within:border-[#1A6B3C] transition-colors bg-gray-50 items-center px-4">
                <Lock size={20} className="text-gray-400" />
                <input
                  type="password"
                  className="w-full bg-transparent px-3 py-4 outline-none text-gray-900 text-lg font-bold tracking-widest"
                  placeholder="••••"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  autoFocus
                />
              </div>
              {error && <p className="text-red-500 text-xs mt-2 font-bold">⚠️ {error}</p>}
              <button type="button" onClick={() => { setStep('phone'); setPhone(''); }} className="text-gray-500 text-sm mt-3 underline font-medium">
                दूसरे नंबर से लॉगिन करें
              </button>
            </div>
            <button type="submit" disabled={loading} className="w-full bg-[#1A6B3C] text-white text-lg font-bold py-4 rounded-xl shadow-md hover:bg-[#155a30] transition-all">
              {loading ? 'कृपया प्रतीक्षा करें...' : 'लॉगिन करें'}
            </button>
          </form>
        )}

        {step === 'create_password' && (
          <form onSubmit={handleCreatePassword} className="w-full animate-fade-in-up">
            <h2 className="text-2xl font-black text-[#1C2B1A] mb-2">सुरक्षा के लिए पासवर्ड बनाएं</h2>
            <p className="text-gray-500 mb-6 text-sm font-medium">अगली बार लॉगिन आसान होगा</p>
            
            <div className="mb-4">
              <label className="block text-sm font-bold text-gray-700 mb-2">नया पासवर्ड</label>
              <div className="flex border-2 border-gray-200 rounded-xl overflow-hidden focus-within:border-[#1A6B3C] bg-gray-50 items-center px-4">
                <Lock size={20} className="text-gray-400" />
                <input
                  type="password"
                  className="w-full bg-transparent px-3 py-3 outline-none text-gray-900 text-lg font-bold tracking-widest"
                  placeholder="••••"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  autoFocus
                />
              </div>
            </div>
            <div className="mb-6">
              <label className="block text-sm font-bold text-gray-700 mb-2">पासवर्ड दोबारा लिखें</label>
              <div className="flex border-2 border-gray-200 rounded-xl overflow-hidden focus-within:border-[#1A6B3C] bg-gray-50 items-center px-4">
                <Lock size={20} className="text-gray-400" />
                <input
                  type="password"
                  className="w-full bg-transparent px-3 py-3 outline-none text-gray-900 text-lg font-bold tracking-widest"
                  placeholder="••••"
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); setError(''); }}
                />
              </div>
              {error && <p className="text-red-500 text-xs mt-3 font-bold text-center">⚠️ {error}</p>}
            </div>
            
            <button type="submit" disabled={!password || password !== confirmPassword} className="w-full bg-[#1A6B3C] text-white text-lg font-bold py-4 rounded-xl shadow-md transition-all hover:bg-[#155a30] disabled:opacity-50">
              पासवर्ड सेट करें
            </button>
          </form>
        )}

        {step === 'profile' && (
          <form onSubmit={handleProfileSubmit} className="w-full animate-fade-in-up">
            <h2 className="text-xl font-black text-[#1C2B1A] mb-1">किसान प्रोफाइल</h2>
            <p className="text-[#C4521A] mb-6 text-xs font-bold">सही जानकारी से AI आपको बेहतर सलाह देगा</p>
            
            <div className="max-h-[50vh] overflow-y-auto pr-2 pb-4 space-y-4 custom-scrollbar">
              
              {/* Personal */}
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-1"><User size={14}/> व्यक्तिगत जानकारी</h3>
                <div className="mb-3">
                  <label className="block text-xs font-bold text-gray-700 mb-1">आपका शुभ नाम *</label>
                  <input type="text" className="w-full border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-[#1A6B3C] font-bold" placeholder="उदा. राम कुमार" value={profile.name} onChange={(e) => setProfile({...profile, name: e.target.value})} />
                </div>
              </div>

              {/* Location */}
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-1"><MapPin size={14}/> पता</h3>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">गाँव *</label>
                    <input type="text" className="w-full border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-[#1A6B3C] font-bold" placeholder="गाँव" value={profile.village} onChange={(e) => setProfile({...profile, village: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">शहर/जिला</label>
                    <input type="text" className="w-full border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-[#1A6B3C] font-bold" placeholder="जिला" value={profile.city} onChange={(e) => setProfile({...profile, city: e.target.value})} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">राज्य</label>
                  <select className="w-full border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-[#1A6B3C] font-bold bg-white" value={profile.state} onChange={(e) => setProfile({...profile, state: e.target.value})}>
                    <option>मध्य प्रदेश</option>
                    <option>उत्तर प्रदेश</option>
                    <option>राजस्थान</option>
                    <option>पंजाब</option>
                    <option>हरियाणा</option>
                    <option>अन्य</option>
                  </select>
                </div>
              </div>

              {/* Farm */}
              <div className="bg-green-50 p-3 rounded-xl border border-green-100">
                <h3 className="text-xs font-bold text-green-700 uppercase tracking-wider mb-3 flex items-center gap-1"><Sprout size={14}/> खेत की जानकारी</h3>
                <div className="mb-3">
                  <label className="block text-xs font-bold text-green-900 mb-1">कौन सी फसल बोई है?</label>
                  <input type="text" className="w-full border border-green-200 rounded-lg px-3 py-2 outline-none focus:border-[#1A6B3C] font-bold" placeholder="उदा. गेहूँ, सरसों" value={profile.crop} onChange={(e) => setProfile({...profile, crop: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-green-900 mb-1">खेत का आकार *</label>
                  <input type="text" className="w-full border border-green-200 rounded-lg px-3 py-2 outline-none focus:border-[#1A6B3C] font-bold" placeholder="उदा. 4 एकड़" value={profile.land} onChange={(e) => setProfile({...profile, land: e.target.value})} />
                </div>
              </div>

              {/* Income Overview */}
              <div className="bg-orange-50 p-3 rounded-xl border border-orange-100">
                <h3 className="text-xs font-bold text-orange-700 uppercase tracking-wider mb-3 flex items-center gap-1"><IndianRupee size={14}/> पिछला रिकॉर्ड</h3>
                <div className="mb-3">
                  <label className="block text-xs font-bold text-orange-900 mb-1">पिछली बेची गई फसल</label>
                  <input type="text" className="w-full border border-orange-200 rounded-lg px-3 py-2 outline-none focus:border-[#C4521A] font-bold" placeholder="उदा. सोयाबीन" value={profile.lastCrop} onChange={(e) => setProfile({...profile, lastCrop: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                   <div>
                    <label className="block text-xs font-bold text-orange-900 mb-1">कुल आय (₹)</label>
                    <input type="number" className="w-full border border-orange-200 rounded-lg px-3 py-2 outline-none focus:border-[#C4521A] font-bold" placeholder="100000" value={profile.income} onChange={(e) => setProfile({...profile, income: e.target.value})} />
                   </div>
                   <div>
                    <label className="block text-xs font-bold text-orange-900 mb-1">मुनाफा (₹)</label>
                    <input type="number" className="w-full border border-orange-200 rounded-lg px-3 py-2 outline-none focus:border-[#C4521A] font-bold" placeholder="40000" value={profile.profit} onChange={(e) => setProfile({...profile, profit: e.target.value})} />
                   </div>
                </div>
              </div>

            </div>
            
            {error && <p className="text-red-500 text-xs mt-3 mb-2 font-bold text-center">⚠️ {error}</p>}
            <button type="submit" disabled={loading} className="w-full bg-[#1A6B3C] text-white text-lg font-bold py-4 rounded-xl shadow-md hover:bg-[#155a30] transition mt-2">
              {loading ? 'Saving...' : 'प्रोफाइल सेव करें'}
            </button>
          </form>
        )}
      </div>

      <div className="relative mt-8 pb-4 flex items-center justify-center gap-2 text-white/70 text-xs font-bold uppercase tracking-widest drop-shadow-md z-10 w-full">
        <Leaf size={14} />
        <span>Made for Indian Farmers</span>
      </div>
      </div>
    </div>
  );
};

export default LoginScreen;
