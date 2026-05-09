import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function ServiceLogin({ service }) {
  const { login, SERVICE_CREDENTIALS } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);

  const config = SERVICE_CREDENTIALS[service];

  const handleSubmit = (e) => {
    e.preventDefault();
    const result = login(service, username, password);
    if (result.success) {
      if (Notification.permission === 'default') Notification.requestPermission();
      navigate(`/${service}`);
    } else {
      setError(result.error);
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
            <label>Username</label>
            <input type="text" value={username} onChange={e => setUsername(e.target.value)}
              placeholder="Enter service username" autoComplete="username" />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="Enter password" autoComplete="current-password" />
          </div>
          {error && <div className="login-error">⚠ {error}</div>}
          <button type="submit" className="login-btn">Access Dashboard</button>
        </form>
        <a href="/" className="login-back">← Back to AstraSOS</a>
      </div>
    </div>
  );
}
