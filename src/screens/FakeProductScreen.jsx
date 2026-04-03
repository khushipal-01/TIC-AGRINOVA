import React, { useState, useRef } from 'react';
import Navbar from '../components/Navbar';
import { ScanBarcode, Loader2, AlertTriangle, ShieldCheck, MapPin, Phone, Search } from 'lucide-react';

const FakeProductScreen = () => {
  const [scanning, setScanning] = useState(false);
  const [batchNo, setBatchNo] = useState('');
  const [result, setResult] = useState(null); // null when idle
  const fileInputRef = useRef(null);

  const startScan = async (mockBatch = null) => {
    const finalBatch = mockBatch || batchNo;
    if (!finalBatch.trim()) return;
    
    setScanning(true);
    setResult(null);
    
    try {
      const response = await fetch('/api/pesticide/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ batch_number: finalBatch }),
      });
      
      const data = await response.json();
      
      setResult(data);
      setScanning(false);
      
    } catch (error) {
      console.error(error);
      setResult({
        status: 'error',
        batch: finalBatch,
        message: 'सर्वर से संपर्क नहीं हो पाया। कृपया बाद में प्रयास करें।'
      });
      setScanning(false);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    setScanning(true);
    setResult(null);
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const response = await fetch('/api/pesticide/scan', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error("Upload error", error);
      setResult({ status: 'error', message: 'स्कैन विफल रहा।' });
    }
    setScanning(false);
  };

  const triggerFileUpload = () => {
    if(fileInputRef.current) fileInputRef.current.click();
  };

  return (
    <div className="flex flex-col h-full bg-[#F5F5EE] dark:bg-gray-950 min-h-screen pb-6 transition-colors">
      <Navbar title="नकली उत्पाद जाँच" />

      <div className="p-4 flex-1">
        {!result && !scanning && (
          <div className="animate-fade-in-up h-full flex flex-col justify-center mt-4">
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
            />
            <button 
              onClick={triggerFileUpload}
              className="w-full border-4 border-dashed border-[#C4521A]/30 dark:border-orange-500/30 rounded-3xl p-6 flex flex-col items-center justify-center bg-white/50 dark:bg-gray-900/50 mb-6 relative overflow-hidden group hover:border-[#C4521A] dark:hover:border-orange-500 transition-colors cursor-pointer"
            >
              <ScanBarcode size={64} className="text-[#C4521A]/80 dark:text-orange-400 mb-4 group-hover:scale-110 transition-transform" strokeWidth={1} />
              <p className="text-[#1C2B1A] dark:text-white font-bold text-xl">Barcode Scan करो 📷</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-2 text-center">
                क्लिक करें और कैमरे से दवाई की बोतल स्कैन करें
              </p>
            </button>

            <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 shadow-sm mb-6 border border-gray-100 dark:border-gray-800 transition-colors">
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">बैच नंबर (Batch No.)</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="उदा. PEST-001" 
                  value={batchNo}
                  onChange={(e) => setBatchNo(e.target.value)}
                  className="flex-1 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-xl px-4 py-3 outline-none focus:border-[#C4521A] focus:ring-1 focus:ring-[#C4521A] transition-all uppercase"
                />
              </div>
            </div>

            <button
              onClick={startScan}
              disabled={!batchNo.trim()}
              className={`w-full text-white py-4.5 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 shadow-md transition-all ${batchNo.trim() ? 'bg-[#C4521A] hover:bg-[#A34213] focus:scale-95' : 'bg-gray-400 cursor-not-allowed'}`}
            >
              <Search size={24} />
              Verify (जाँच करें)
            </button>
          </div>
        )}

        {scanning === true && (
          <div className="flex flex-col items-center justify-center h-[50vh]">
            <ScanBarcode size={80} className="text-[#C4521A] dark:text-orange-500 animate-pulse mb-6" />
            <div className="flex items-center gap-3 bg-white dark:bg-gray-800 px-5 py-3 rounded-full shadow-sm">
              <Loader2 className="animate-spin text-[#C4521A] dark:text-orange-500" size={20} />
              <span className="font-bold text-gray-700 dark:text-gray-200 tracking-wide">जाँच की जा रही है...</span>
            </div>
          </div>
        )}

        {result?.status === 'fake' && (
          <div className="animate-fade-in-up pt-4">
            {/* Fake Result Card */}
            <div className="bg-red-600 rounded-3xl p-6 text-white text-center shadow-lg mb-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-bl-full pointer-events-none"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-tr-full pointer-events-none"></div>

              <div className="bg-white text-red-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner relative z-10">
                <AlertTriangle size={40} className="animate-pulse" />
              </div>
              <h2 className="text-3xl font-black mb-2 flex justify-center items-center gap-2 relative z-10">
                🚨 नकली है!
              </h2>
              <p className="text-red-100 font-medium mb-4 text-sm relative z-10">
                {result.message}
              </p>

              <div className="bg-red-700/50 rounded-xl p-3 text-sm font-mono tracking-widest border border-red-500/30">
                Batch: {result.batch}
              </div>
            </div>

            {/* Nearby Verified Dealers */}
            {result.dealers && result.dealers.length > 0 && (
              <>
                <h3 className="font-bold text-[#1C2B1A] dark:text-gray-200 mb-3 px-1">आसपास के असली विक्रेता (Verified)</h3>
                <div className="space-y-3 mb-6">
                  {result.dealers.map((dealer, idx) => (
                    <div key={idx} className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-gray-800 dark:text-gray-100 flex items-center gap-1.5">
                          <ShieldCheck size={16} className="text-green-600 dark:text-green-400" />
                          {dealer.name}
                        </h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1">
                          <MapPin size={12} /> {dealer.distance} दूर
                        </p>
                      </div>
                      <button className="bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 p-2.5 rounded-full">
                        <Phone size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}

            <div className="flex gap-3 mt-8">
              <button className="flex-1 bg-white dark:bg-gray-800 border-2 border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 py-3.5 rounded-xl font-bold shadow-sm hover:bg-red-50 dark:hover:bg-red-900/20">
                Report करें
              </button>
              <button
                onClick={() => { setResult(null); setBatchNo(''); }}
                className="flex-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 py-3.5 rounded-xl font-bold shadow-sm text-sm hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                दूसरा स्कैन करें
              </button>
            </div>
          </div>
        )}

        {result?.status === 'genuine' && (
          <div className="animate-fade-in-up pt-4">
            {/* Genuine Result Card */}
            <div className="bg-[#1A6B3C] rounded-3xl p-6 text-white text-center shadow-lg mb-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-bl-full pointer-events-none"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-tr-full pointer-events-none"></div>

              <div className="bg-green-500 border-4 border-green-400 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm relative z-10">
                <ShieldCheck size={40} className="text-white" />
              </div>
              <h2 className="text-3xl font-black mb-2 flex justify-center items-center gap-2 relative z-10">
                ✅ असली है!
              </h2>
              <p className="text-green-100 font-medium mb-2 text-sm relative z-10">
                {result.product_name}
              </p>
              <p className="text-white font-medium mb-4 text-xs relative z-10">
                {result.message}
              </p>

              <div className="bg-green-800/50 rounded-xl p-3 text-sm font-mono tracking-widest border border-green-600/50">
                Batch: {result.batch}
              </div>
            </div>

            <button
              onClick={() => { setResult(null); setBatchNo(''); }}
              className="w-full bg-white border-2 border-gray-200 text-gray-700 py-3.5 rounded-xl font-bold shadow-sm"
            >
              दूसरा स्कैन करें
            </button>
          </div>
        )}

        {result?.status === 'error' && (
          <div className="animate-fade-in-up pt-4">
            <div className="bg-gray-100 rounded-3xl p-6 text-gray-800 text-center shadow-lg mb-6">
              <AlertTriangle size={40} className="text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-black mb-2">
                त्रुटि
              </h2>
              <p className="text-sm">
                {result.message}
              </p>
            </div>
            <button
              onClick={() => setResult(null)}
              className="w-full bg-[#C4521A] text-white py-3.5 rounded-xl font-bold shadow-sm"
            >
              पुनः प्रयास करें
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default FakeProductScreen;
