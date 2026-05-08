import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { MonitoringProvider } from './context/MonitoringContext';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import Profile from './pages/Profile';
import LiveMonitor from './pages/LiveMonitor';
import Dashboard from './pages/Dashboard';
import WellnessHub from './pages/WellnessHub';
import Rewards from './pages/Rewards';
import RiskAssessment from './pages/RiskAssessment';
import Insights from './pages/Insights';
import NotificationManager from './components/NotificationManager';
import Chatbot from './components/Chatbot';

function App() {
  return (
    <Router>
      <MonitoringProvider>
        <Sidebar />
        <main id="main-content">
          <Routes>
            <Route path="/" element={<Navigate to="/hero" />} />
            <Route path="/hero" element={<Home />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/monitor" element={<LiveMonitor />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/wellness" element={<WellnessHub />} />
            <Route path="/rewards" element={<Rewards />} />
            <Route path="/risk" element={<RiskAssessment />} />
            <Route path="/insights" element={<Insights />} />
          </Routes>
        </main>
        <NotificationManager />
        <Chatbot />
      </MonitoringProvider>
    </Router>
  );
}

export default App;
