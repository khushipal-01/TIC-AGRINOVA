import React, { useState, useEffect, useRef } from 'react';
import Navbar from '../components/Navbar';
import { Mic, Send, Volume2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const VoiceScreen = () => {
  const { language, setLanguage, t } = useAppContext();
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Fetch greeting on mount or language change if empty
    const fetchGreeting = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('http://127.0.0.1:8000/text-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            text: "Hi, please introduce yourself as Khet Saathi Voice Assistant shortly.",
          })
        });
        setIsLoading(false);
        const data = await response.json();
        if (data.success) {
          setMessages([{
            id: Date.now(),
            sender: 'ai',
            text: data.text,
            audio_url: data.audio_url,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }]);
        }
      } catch (error) {
        setIsLoading(false);
        console.error("Error fetching greeting:", error);
      }
    };

    if (messages.length === 0 || messages[0]?.sender === 'ai') {
        fetchGreeting();
    }
  }, [language]);


  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isListening]);

  const handleMicClick = () => {
    if (isListening) return;

    if (!('webkitSpeechRecognition' in window)) {
      alert("आपके ब्राउज़र में बोलकर सर्च करने की सुविधा नहीं है। कृपया Chrome का इस्तेमाल करें।");
      return;
    }

    const recognition = new window.webkitSpeechRecognition();
    recognition.lang = language === 'hi' ? 'hi-IN' : (language === 'mr' ? 'mr-IN' : 'en-IN');
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = async (event) => {
      const transcript = event.results[0][0].transcript;
      const newUserMsg = { id: Date.now(), sender: 'user', text: transcript, time: 'Now' };
      setMessages(prev => [...prev, newUserMsg]);
      setIsListening(false);
      setIsLoading(true);

      try {
        const response = await fetch('http://127.0.0.1:8000/text-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            text: transcript
          })
        });
        const data = await response.json();
        setIsLoading(false);
        
        if (data.success) {
          setMessages(prev => [...prev, {
            id: Date.now() + 1,
            sender: 'ai',
            text: data.text,
            audio_url: data.audio_url,
            time: 'Now'
          }]);

          // Play Python Backend TTS Voice
          if (data.audio_url) {
            const audio = new Audio(`http://127.0.0.1:8000${data.audio_url}`);
            audio.play().catch(e => console.error("Error playing audio:", e));
          }
        } else {
           throw new Error(data.error);
        }

      } catch (error) {
        setIsLoading(false);
        console.error("Error communicating with backend:", error);
        setMessages(prev => [...prev, {
          id: Date.now() + 1,
          sender: 'ai',
          text: "माफ़ करें, सर्वर से संपर्क नहीं हो पाया।",
          time: 'Now'
        }]);
      }
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  return (
    <div className="flex flex-col h-full bg-[#F5F5EE] dark:bg-gray-950 transition-colors">
      <Navbar title={t('voice')} />
      
      {/* Languages */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-sm sticky top-[68px] z-40 transition-colors">
        <div className="flex">
          {[
            { id: 'hi', label: 'हिंदी' },
            { id: 'en', label: 'English' }
          ].map((lang) => (
            <button
              key={lang.id}
              onClick={() => setLanguage(lang.id)}
              className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors ${
                language === lang.id 
                  ? 'border-primary text-primary bg-primary/10 dark:bg-primary/20 dark:text-accent' 
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 pb-32 w-full">
        <div className="flex flex-col gap-4 max-w-4xl mx-auto w-full">
          {messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex w-full ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'ai' && (
                <div className="w-8 h-8 rounded-full bg-primary text-white flex justify-center items-center text-xs font-bold shrink-0 mr-2 mt-auto mb-1">
                  AI
                </div>
              )}
              
              <div 
                className={`max-w-[85%] p-3.5 rounded-2xl relative shadow-sm ${
                  msg.sender === 'user' 
                    ? 'bg-primary text-white rounded-br-sm' 
                    : 'bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-bl-sm'
                }`}
              >
                {msg.image && (
                  <div className="mb-3 rounded-xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-700">
                    <img src={msg.image} alt="AI Context" className="w-full h-32 object-cover" />
                  </div>
                )}
                <div className="text-[15px] leading-relaxed font-medium font-sans whitespace-pre-wrap">
                  {msg.text.split('**').map((part, i) => i % 2 === 1 ? <strong key={i}>{part}</strong> : part)}
                </div>
                {msg.suggestions && msg.suggestions.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-100/50 dark:border-gray-700">
                    {msg.suggestions.map((sug, i) => (
                      <span key={i} className="bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600 text-[10px] font-bold px-2 py-1 rounded-full cursor-pointer hover:bg-green-50 dark:hover:bg-green-900">
                        {sug}
                      </span>
                    ))}
                  </div>
                )}
                <div className={`text-[10px] mt-2 flex items-center justify-end gap-1 ${
                  msg.sender === 'user' ? 'text-green-100' : 'text-gray-400 dark:text-gray-500'
                }`}>
                  {msg.time}
                </div>
                {msg.sender === 'ai' && msg.audio_url && (
                  <button onClick={() => {
                        const audio = new Audio(`http://127.0.0.1:8000${msg.audio_url}`);
                        audio.play().catch(e => console.error(e));
                      }} className="absolute top-2 -right-10 w-8 h-8 flex items-center justify-center bg-white dark:bg-gray-800 shadow-sm border border-gray-100 dark:border-gray-700 rounded-full text-gray-500 hover:text-primary">
                    <Volume2 size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
          
           {isLoading && (
            <div className="flex w-full justify-start mt-2 fade-in">
               <div className="w-8 h-8 rounded-full bg-primary text-white flex justify-center items-center text-xs font-bold shrink-0 mr-2">
                  AI
                </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl rounded-bl-sm border border-gray-100 dark:border-gray-700 shadow-sm flex items-center gap-2 max-w-[80%]">
                 <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }}></div>
                 <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }}></div>
                 <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }}></div>
                 <span className="text-xs text-gray-400 ml-2">सोच रहा हूँ...</span>
              </div>
            </div>
          )}
          
          {isListening && (
            <div className="flex w-full justify-start mt-2">
               <div className="w-8 h-8 rounded-full bg-[#1A6B3C] text-white flex justify-center items-center text-xs font-bold shrink-0 mr-2">
                  AI
                </div>
              <div className="bg-white p-4 rounded-2xl rounded-bl-sm border border-gray-100 shadow-sm flex items-center gap-2 max-w-[80%]">
                 <div className="w-2 h-2 rounded-full bg-[#1A6B3C] animate-pulse" style={{ animationDelay: '0ms' }}></div>
                 <span className="text-xs text-gray-500">सुन रहा हूँ...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Mic Button Fixed Bottom */}
      <div className="fixed bottom-[80px] md:bottom-6 left-0 md:left-64 right-0 p-4 w-full md:w-[calc(100%-16rem)] bg-gradient-to-t from-[#F5F5EE] dark:from-gray-950 via-[#F5F5EE] dark:via-gray-950 to-transparent pt-12 z-40 transition-colors pointer-events-none">
        <div className="flex justify-center -translate-y-4 max-w-5xl mx-auto pointer-events-auto">
          <div className={`relative ${isListening ? 'animate-pulse' : ''}`}>
            {isListening && (
              <div className="absolute inset-0 bg-red-500 rounded-full blur-xl opacity-40 animate-ping"></div>
            )}
            <button 
              onClick={handleMicClick}
              className={`w-20 h-20 rounded-full flex items-center justify-center shadow-xl text-white transition-all transform active:scale-90 z-10 relative border-4 border-white dark:border-gray-950 ${
                isListening ? 'bg-red-500' : 'bg-primary hover:bg-secondary'
              }`}
            >
              <Mic size={36} className={`${isListening ? 'animate-bounce' : ''}`} />
            </button>
          </div>
        </div>
        <p className="text-center text-sm font-bold mt-2 text-gray-500 pb-2">
          {isListening ? 'सुन रहा हूँ...' : 'बोलने के लिए माइक दबाएं'}
        </p>
      </div>
    </div>
  );
};

export default VoiceScreen;
