import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import AiAssistant from './pages/AiAssistant';
import DiseaseDetection from './pages/DiseaseDetection';
import Weather from './pages/Weather';
import Agronomist from './pages/Agronomist';
import Profile from './pages/Profile';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="ai-assistant" element={<AiAssistant />} />
          <Route path="disease-detection" element={<DiseaseDetection />} />
          <Route path="weather" element={<Weather />} />
          <Route path="agronomist" element={<Agronomist />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
