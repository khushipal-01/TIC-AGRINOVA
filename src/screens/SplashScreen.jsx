import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Leaf, Loader2 } from 'lucide-react';

const SplashScreen = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/language');
    }, 3000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="h-full min-h-screen flex flex-col items-center justify-center bg-[url('https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400')] bg-cover bg-center text-white overflow-hidden relative">
      <div className="absolute inset-0 bg-black/60 z-0"></div>
      
      <div className="flex flex-col items-center justify-center z-10 animate-fade-in-up">
        <div className="bg-white/10 p-4 rounded-full mb-6 backdrop-blur-sm border border-white/20 shadow-xl">
          <Leaf size={64} className="text-[#52C47A]" strokeWidth={1.5} />
        </div>
        <h1 className="text-4xl font-black tracking-tight mb-2 text-white">KhetSaathi</h1>
        <p className="text-[#52C47A] text-lg font-bold tracking-wide">
          किसान का सच्चा साथी
        </p>
      </div>

      <div className="absolute bottom-16 flex flex-col items-center z-10">
        <Loader2 className="w-8 h-8 animate-spin text-[#52C47A]" />
        <span className="text-xs text-white/50 mt-4 tracking-widest uppercase font-bold">Loading</span>
      </div>
    </div>
  );
};

export default SplashScreen;
