import { useAuth } from '../context/AuthContext';
import { useIncidents } from '../hooks/useIncidents';
import { useNavigate } from 'react-router-dom';
import IncidentTable from './IncidentTable';

export default function ServiceDashboard({ service }) {
  const { logout, SERVICE_CREDENTIALS } = useAuth();
  const { incidents, unroutedIncidents, loading, newCount, clearNewCount } = useIncidents(service);
  const navigate = useNavigate();
  const config = SERVICE_CREDENTIALS[service];

  const stats = {
    total: incidents.length,
    critical: incidents.filter(i => (i.final_severity || i.severity || '').toUpperCase() === 'CRITICAL').length,
    high: incidents.filter(i => (i.final_severity || i.severity || '').toUpperCase() === 'HIGH').length,
    analyzed: incidents.filter(i => (i.status || '').toUpperCase() === 'ANALYZED').length,
  };

  const handleLogout = () => {
    logout(service);
    navigate(`/${service}/login`);
  };

  return (
    <div className="dashboard" style={{ '--service-color': config.color }}>
      <header className="dash-header">
        <div className="dash-header-left">
          <span className="dash-icon">{config.icon}</span>
          <div>
            <h1 className="dash-title">{config.label}</h1>
            <p className="dash-subtitle">AstraSOS Emergency Dashboard</p>
          </div>
        </div>
        <div className="dash-header-right">
          <button className="notif-btn" onClick={clearNewCount}>
            🔔
            {newCount > 0 && <span className="notif-badge">{newCount}</span>}
          </button>
          <div className="dash-user">
            <span className="dash-user-dot" style={{ background: config.color }}></span>
            {config.label}
          </div>
          <button className="btn-logout" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <div className="dash-stats">
        <div className="stat-card">
          <h3>Total Cases</h3>
          <p style={{ color: config.color }}>{stats.total}</p>
        </div>
        <div className="stat-card">
          <h3>Critical</h3>
          <p style={{ color: '#EF4444' }}>{stats.critical}</p>
        </div>
        <div className="stat-card">
          <h3>High Severity</h3>
          <p style={{ color: '#F59E0B' }}>{stats.high}</p>
        </div>
        <div className="stat-card">
          <h3>Analyzed</h3>
          <p style={{ color: '#10B981' }}>{stats.analyzed}</p>
        </div>
      </div>

      <main className="dash-main">
        <div className="dash-section-header">
          <h2>Active Incidents</h2>
          {newCount > 0 && (
            <div className="new-alert" onClick={clearNewCount}>
              <span className="pulse-dot"></span>
              {newCount} new case{newCount > 1 ? 's' : ''} — Click to acknowledge
            </div>
          )}
        </div>
        <IncidentTable incidents={incidents} loading={loading} serviceColor={config.color} />
        
        <div className="dash-section-header" style={{ marginTop: '40px' }}>
          <h2>General / Unrouted Incidents</h2>
        </div>
        <IncidentTable incidents={unroutedIncidents} loading={loading} serviceColor={config.color} />
      </main>
    </div>
  );
}
