import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import ServiceLogin from './components/ServiceLogin';
import ServiceDashboard from './components/ServiceDashboard';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ style: { background: '#1E293B', color: '#F1F5F9', border: '1px solid rgba(148,163,184,0.08)' }}} />
        <Routes>
          <Route path="/" element={<LandingPage />} />

          {/* Hospital */}
          <Route path="/hospital/login" element={<ServiceLogin service="hospital" />} />
          <Route path="/hospital" element={<ProtectedRoute service="hospital"><ServiceDashboard service="hospital" /></ProtectedRoute>} />

          {/* Police */}
          <Route path="/police/login" element={<ServiceLogin service="police" />} />
          <Route path="/police" element={<ProtectedRoute service="police"><ServiceDashboard service="police" /></ProtectedRoute>} />

          {/* Fire */}
          <Route path="/fire/login" element={<ServiceLogin service="fire" />} />
          <Route path="/fire" element={<ProtectedRoute service="fire"><ServiceDashboard service="fire" /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
