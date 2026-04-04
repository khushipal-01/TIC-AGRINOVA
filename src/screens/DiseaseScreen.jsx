import React, { useState, useRef, useCallback } from 'react';
import Navbar from '../components/Navbar';
import { Camera, Image as ImageIcon, Loader2, AlertCircle, CheckCircle2, PhoneCall, X } from 'lucide-react';
import Webcam from 'react-webcam';
import { useAppContext } from '../context/AppContext';
import { sendSystemNotification } from '../utils/notifications';

const DiseaseScreen = () => {
  const { t, language } = useAppContext();
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [imagePreview, setImagePreview] = useState("https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=400");
  const [isWebcamActive, setIsWebcamActive] = useState(false);
  const fileInputRef = useRef(null);
  const webcamRef = useRef(null);

  const processFile = async (file) => {
    setImagePreview(URL.createObjectURL(file));
    setAnalyzing(true);
    setResult(null);
    setIsWebcamActive(false);
    
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/predict', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      
      const formattedResult = {
        name: data.disease,
        scientificName: "MobileNetV2 CNN Analysis",
        confidence: data.confidence, // This is a string like "94.2%"
        buy_links: data.buy_links || [],
        treatment: {
          chemical: data.solution,
          dosage: "निर्देश अनुसार",
          timing: "सुबह/शाम",
          estimatedCost: "स्थानीय बाजार दर"
        }
      };
      
      setTimeout(() => {
        setResult(formattedResult);
        setAnalyzing(false);
        sendSystemNotification(t('ai_analyzing').replace('...', '') + ' ' + formattedResult.name, {
          body: `${formattedResult.treatment.chemical}`
        });
      }, 500);

    } catch (err) {
      console.error(err);
      setTimeout(() => {
        setResult({
          name: "सर्वर त्रुटि",
          scientificName: "Connection Failed",
          confidence: 0,
          treatment: {
            chemical: "उपलब्ध नहीं",
            dosage: "-",
            timing: "-",
            estimatedCost: "-"
          }
        });
        setAnalyzing(false);
      }, 1500);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    processFile(file);
  };

  const capturePhoto = useCallback(() => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        fetch(imageSrc)
          .then(res => res.blob())
          .then(blob => {
            const file = new File([blob], "capture.jpg", { type: "image/jpeg" });
            processFile(file);
          });
      }
    }
  }, [webcamRef]);

  const triggerCamera = () => {
    setIsWebcamActive(true);
  };

  const triggerGallery = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F5F5EE] dark:bg-gray-950 min-h-screen pb-6 transition-colors">
      <Navbar title={t('crop_disease') || "फसल रोग डिटेक्शन"} />

      {isWebcamActive && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col pt-[calc(env(safe-area-inset-top)+1rem)] pb-[calc(env(safe-area-inset-bottom)+2rem)]">
          <div className="flex justify-between items-center px-4 mb-4 text-white">
            <h2 className="text-xl font-bold">फोटो खींचें</h2>
            <button onClick={() => setIsWebcamActive(false)} className="bg-white/20 p-2 rounded-full backdrop-blur-md">
              <X size={24} />
            </button>
          </div>
          
          <div className="flex-1 relative overflow-hidden bg-black flex items-center justify-center rounded-2xl mx-2">
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              videoConstraints={{ facingMode: "environment" }}
              className="w-full h-full object-cover"
            />
            {/* Guide overlay */}
            <div className="absolute inset-0 pointer-events-none border-2 border-dashed border-white/40 m-6 rounded-xl flex items-center justify-center">
               <div className="bg-black/50 text-white/80 px-4 py-2 rounded-full text-sm backdrop-blur-md">
                  फसल की बीमारी को बीच में रखें
               </div>
            </div>
          </div>
          
          <div className="flex justify-center items-center h-32 space-x-12 px-6 mt-4">
            <button 
              onClick={capturePhoto}
              className="bg-white text-primary p-5 rounded-full border-[6px] border-white/30 backdrop-blur-md transform active:scale-95 transition-all shadow-xl flex items-center justify-center"
            >
              <Camera size={36} className="text-primary" />
            </button>
          </div>
        </div>
      )}

      <div className="p-4 flex-1">
        {!result && !analyzing && (
          <div className="animate-fade-in-up h-full flex flex-col justify-center mt-10">
            <div className="border-4 border-dashed border-primary/30 dark:border-primary/50 rounded-3xl h-64 flex flex-col items-center justify-center bg-white/50 dark:bg-gray-900/50 mb-8 relative overflow-hidden transition-colors">
              <Camera size={48} className="text-primary/50 dark:text-primary mb-3" />
              <p className="text-[#1C2B1A] dark:text-gray-100 font-bold text-lg">{t('capture_photo')}</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{t('gallery')}</p>
            </div>

            <input 
              type="file" 
              accept="image/*" 
              capture="environment"
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
            />

            <div className="flex gap-4">
              <button 
                onClick={triggerCamera}
                className="flex-1 bg-primary text-white py-4 rounded-2xl font-bold flex flex-col items-center gap-2 shadow-sm focus:scale-95 transition-transform hover:bg-secondary"
              >
                <Camera size={24} />
                <span>{t('open_camera')}</span>
              </button>
              <button 
                onClick={triggerGallery}
                className="flex-1 bg-white dark:bg-gray-800 border-2 border-primary text-primary dark:text-accent py-4 rounded-2xl font-bold flex flex-col items-center gap-2 shadow-sm focus:scale-95 transition-transform hover:bg-green-50 dark:hover:bg-gray-700"
              >
                <ImageIcon size={24} />
                <span>{t('gallery')}</span>
              </button>
            </div>
          </div>
        )}

        {analyzing && (
          <div className="flex flex-col items-center justify-center h-64 mt-20">
            <div className="relative">
              <div className="w-24 h-24 border-4 border-primary/20 dark:border-primary/40 rounded-full animate-spin"></div>
              <div className="w-24 h-24 border-4 border-primary rounded-full animate-spin absolute top-0 left-0 border-t-transparent"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Camera className="text-primary animate-pulse" size={28} />
              </div>
            </div>
            <h3 className="mt-8 text-xl font-bold text-gray-900 dark:text-gray-100 tracking-wide animate-pulse">
              {t('ai_analyzing')}
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm">कृपया प्रतीक्षा करें</p>
          </div>
        )}

        {result && !analyzing && (
          <div className="animate-fade-in-up">
            {/* Image Preview */}
            <div className="w-full h-40 bg-cover bg-center rounded-2xl mb-6 relative shadow-md" style={{ backgroundImage: `url(${imagePreview})` }}>
              <div className="absolute inset-0 bg-black/20 rounded-2xl"></div>
              <div className="absolute bottom-3 left-3 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold border-2 border-white shadow-sm flex items-center gap-1">
                🦠 Infected Area Detected
              </div>
            </div>

            {/* Red Alert Result Card */}
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 rounded-2xl p-4 mb-4 shadow-sm relative overflow-hidden transition-colors">
              <div className="absolute top-0 right-0 w-16 h-16 bg-red-500/10 dark:bg-red-500/5 rounded-bl-full pointer-events-none"></div>
              <div className="flex items-start gap-3">
                <div className="bg-red-100 dark:bg-red-900/50 p-2 rounded-xl text-red-600 dark:text-red-400">
                  <AlertCircle size={24} />
                </div>
                <div className="flex-1">
                  <h2 className="text-red-700 dark:text-red-400 font-bold text-lg mb-1">{result.name} मिला</h2>
                  <p className="text-gray-600 dark:text-gray-400 text-sm italic mb-3">{result.scientificName}</p>
                  
                  <div className="mb-1 flex justify-between text-xs font-bold text-gray-700 dark:text-gray-300">
                    <span>AI Confidence</span>
                    <span>{result.confidence}</span>
                  </div>
                  <div className="w-full bg-red-200 dark:bg-red-900/50 h-2 rounded-full overflow-hidden">
                    <div className="bg-red-500 dark:bg-red-500 h-full rounded-full" style={{ width: result.confidence }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Treatment Card */}
            <div className="bg-[#EEF4E8] dark:bg-green-900/10 border border-primary/30 dark:border-primary/50 rounded-2xl p-4 mb-4 shadow-sm relative overflow-hidden transition-colors">
              <div className="absolute top-0 right-0 w-16 h-16 bg-primary/10 rounded-bl-full pointer-events-none"></div>
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle2 className="text-primary dark:text-accent" size={20} />
                <h3 className="font-bold text-gray-900 dark:text-gray-100 text-lg">{t('treatment')}</h3>
              </div>
              
              <div className="bg-white dark:bg-gray-800 rounded-xl p-3 grid grid-cols-2 gap-y-3 gap-x-2 text-sm border border-gray-100 dark:border-gray-700">
                <div className="col-span-2">
                  <span className="text-gray-500 dark:text-gray-400 text-xs block mb-0.5">दवाई का नाम</span>
                  <span className="font-bold text-gray-900 dark:text-gray-100 text-base">{result.treatment.chemical}</span>
                </div>
                <div>
                  <span className="text-gray-500 dark:text-gray-400 text-xs block mb-0.5">मात्रा (Dosage)</span>
                  <span className="font-semibold text-gray-800 dark:text-gray-200">{result.treatment.dosage}</span>
                </div>
                <div>
                  <span className="text-gray-500 dark:text-gray-400 text-xs block mb-0.5">समय (Timing)</span>
                  <span className="font-semibold text-gray-800 dark:text-gray-200">{result.treatment.timing}</span>
                </div>
                <div className="col-span-2 pt-2 border-t border-gray-100 dark:border-gray-700 mt-1">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400 font-medium text-xs">अनुमानित खर्च:</span>
                    <span className="font-bold text-primary dark:text-accent text-base bg-green-50 dark:bg-green-900/30 px-2 py-0.5 rounded">{result.treatment.estimatedCost}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Fake Warning */}
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-400 dark:border-yellow-600/50 rounded-xl p-3 flex gap-3 items-center mb-4 shadow-sm transition-colors">
              <AlertCircle className="text-yellow-600 dark:text-yellow-500 shrink-0" size={20} />
              <p className="text-sm font-semibold text-yellow-800 dark:text-yellow-300">
                <span className="font-bold text-red-600 dark:text-red-400">{t('fake_alert')} —</span> Verified dealer या ऑनलाइन खरीदें
              </p>
            </div>

            {/* E-Commerce Buy Links */}
            {result.buy_links && result.buy_links.length > 0 && (
              <div className="mb-6">
                <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
                   {t('medicines')}
                </h3>
                <div className="flex gap-2">
                  {result.buy_links.map((link, idx) => (
                    <a 
                      key={idx} 
                      href={link.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex-1 bg-white dark:bg-gray-800 border-2 border-primary/20 hover:border-primary text-gray-800 dark:text-gray-200 py-3 rounded-xl font-bold flex justify-center items-center shadow-sm transition"
                    >
                      {link.platform} पर लें
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3">
               <button className="w-full bg-primary text-white py-3.5 rounded-xl font-bold shadow-sm hover:bg-secondary transition flex items-center justify-center gap-2">
                <PhoneCall size={18} />
                {t('dealer_call')}
              </button>
              <button 
                onClick={() => setResult(null)}
                className="w-full bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 py-3.5 rounded-xl font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition"
              >
                {t('expert_confirm')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DiseaseScreen;
