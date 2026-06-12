/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

const SERVICE_CREDENTIALS = {
  hospital: { label: 'Hospital & Ambulance', color: '#3B82F6', icon: '🏥' },
  police:   { label: 'Police Station',      color: '#F59E0B', icon: '🚔' },
  fire:     { label: 'Fire Fighters',       color: '#EF4444', icon: '🚒' },
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Restore session on mount
    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      setSession(initialSession);
      const currentUser = initialSession?.user ?? null;
      setUser(currentUser);
      setRole(currentUser?.user_metadata?.role ?? null);
      setLoading(false);
    });

    // 2. Subscribe to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, currentSession) => {
      setSession(currentSession);
      const currentUser = currentSession?.user ?? null;
      setUser(currentUser);
      setRole(currentUser?.user_metadata?.role ?? null);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const logout = async (service) => {
    await signOut();
  };

  const isAuthenticated = (service) => {
    return !!session && role === service;
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      session, 
      role, 
      signIn, 
      signOut, 
      logout,
      loading, 
      isAuthenticated, 
      SERVICE_CREDENTIALS 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
export { SERVICE_CREDENTIALS };

