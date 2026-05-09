import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const SERVICE_CREDENTIALS = {
  hospital: { username: 'hospital_admin', password: 'astra_hospital_2026', label: 'Hospital & Ambulance', color: '#3B82F6', icon: '🏥' },
  police:   { username: 'police_admin',   password: 'astra_police_2026',   label: 'Police Station',      color: '#F59E0B', icon: '🚔' },
  fire:     { username: 'fire_admin',     password: 'astra_fire_2026',     label: 'Fire Fighters',       color: '#EF4444', icon: '🚒' },
};

export function AuthProvider({ children }) {
  const [sessions, setSessions] = useState(() => {
    try { return JSON.parse(localStorage.getItem('astra_sessions') || '{}'); }
    catch { return {}; }
  });

  useEffect(() => {
    localStorage.setItem('astra_sessions', JSON.stringify(sessions));
  }, [sessions]);

  const login = (service, username, password) => {
    const creds = SERVICE_CREDENTIALS[service];
    if (!creds) return { success: false, error: 'Unknown service' };
    if (username !== creds.username || password !== creds.password) {
      return { success: false, error: 'Invalid credentials' };
    }
    setSessions(prev => ({ ...prev, [service]: { loggedIn: true, loginTime: Date.now() } }));
    return { success: true };
  };

  const logout = (service) => {
    setSessions(prev => { const n = { ...prev }; delete n[service]; return n; });
  };

  const isAuthenticated = (service) => !!sessions[service]?.loggedIn;

  return (
    <AuthContext.Provider value={{ login, logout, isAuthenticated, sessions, SERVICE_CREDENTIALS }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
export { SERVICE_CREDENTIALS };
