import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import SplashScreen from './screens/SplashScreen';
import LanguageScreen from './screens/LanguageScreen';
import LoginScreen from './screens/LoginScreen';
import DashboardScreen from './screens/DashboardScreen';
import VoiceScreen from './screens/VoiceScreen';
import DiseaseScreen from './screens/DiseaseScreen';
import AgronomistScreen from './screens/AgronomistScreen';
import MandiScreen from './screens/MandiScreen';
import SchemesScreen from './screens/SchemesScreen';
import ProfileScreen from './screens/ProfileScreen';
import StoreScreen from './screens/StoreScreen';
import CropRecommendScreen from './screens/CropRecommendScreen';
import BottomNav from './components/BottomNav';
import Sidebar from './components/Sidebar';
import TopHeader from './components/TopHeader';
import { AppProvider, useAppContext } from './context/AppContext';
import KisanHelplineFloat from './components/KisanHelplineFloat';

// A wrapper that shows BottomNav on mobile and Sidebar on desktop
const AppLayout = ({ children, showNav = true }) => {
  const { language } = useAppContext();
  
  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-gray-950 transition-colors w-full">
      <TopHeader />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <div className="flex-1 w-full overflow-y-auto pb-20 md:pb-6 main-container bg-[#F5F5EE] dark:bg-[#030712] relative">
          {children}
        </div>
      </div>
      {showNav && <BottomNav />}
      <KisanHelplineFloat lang={language} />
    </div>
  );
};

function App() {
  return (
    <AppProvider>
      <div className="min-h-screen bg-[#F5F5EE] dark:bg-gray-950 flex flex-col font-sans transition-all duration-300">
        <div className="w-full h-full min-h-screen bg-transparent relative flex flex-col mx-auto transition-all duration-300 shadow-2xl xl:max-w-[1400px]">
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<SplashScreen />} />
              <Route path="/language" element={<LanguageScreen />} />
              <Route path="/login" element={<LoginScreen />} />
              <Route path="/dashboard" element={<AppLayout><DashboardScreen /></AppLayout>} />
              <Route path="/voice" element={<AppLayout><VoiceScreen /></AppLayout>} />
              <Route path="/disease" element={<AppLayout showNav={false}><DiseaseScreen /></AppLayout>} />
              <Route path="/agronomist" element={<AppLayout showNav={false}><AgronomistScreen /></AppLayout>} />
              <Route path="/mandi" element={<AppLayout><MandiScreen /></AppLayout>} />
              <Route path="/schemes" element={<AppLayout><SchemesScreen /></AppLayout>} />
              <Route path="/profile" element={<AppLayout><ProfileScreen /></AppLayout>} />
              <Route path="/store" element={<AppLayout><StoreScreen /></AppLayout>} />
              <Route path="/crop-recommend" element={<AppLayout showNav={false}><CropRecommendScreen /></AppLayout>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </div>
      </div>
    </AppProvider>
  );
}

export default App;
