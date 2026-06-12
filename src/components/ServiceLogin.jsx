import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function ServiceLogin({ service }) {
  const { signIn, SERVICE_CREDENTIALS } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);

  const config = SERVICE_CREDENTIALS[service];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { user } = await signIn(email, password);
      
      // Enforce department role
      const userRole = user?.user_metadata?.role;
      if (userRole !== service) {
        await supabase.auth.signOut();
        setError(`Access Denied: You do not have the required permissions for the ${config.label} department.`);
        setShake(true);
        setTimeout(() => setShake(false), 500);
        return;
      }

      if (Notification.permission === 'default') Notification.requestPermission();
      navigate(`/${service}`);
    } catch (err) {
      console.error("Login failed:", err);
      // Specific error messaging
      if (err.message?.includes('Invalid login credentials') || err.status === 400) {
        setError('Invalid email or password. Please try again.');
      } else if (err.message?.toLowerCase().includes('network') || err.message?.toLowerCase().includes('fetch')) {
        setError('Network error: Cannot reach authentication server. Please check your internet connection.');
      } else {
        setError(err.message || 'Authentication failed. Please check your credentials.');
      }
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  };

  return (
    <div className="login-page" style={{ '--service-color': config.color }}>
      <div className="login-bg"></div>
      <div className={`login-card ${shake ? 'shake' : ''}`}>
        <div className="login-icon">{config.icon}</div>
        <h1 className="login-title">{config.label}</h1>
        <p className="login-subtitle">AstraSOS Emergency Service Portal</p>
        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <label>Service Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="e.g. police@sos.com" autoComplete="email" required />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="Enter password" autoComplete="current-password" required />
          </div>
          {error && <div className="login-error">⚠ {error}</div>}
          <button type="submit" className="login-btn">Access Dashboard</button>
        </form>
        <a href="/" className="login-back">← Back to AstraSOS</a>
      </div>
    </div>
  );
}

