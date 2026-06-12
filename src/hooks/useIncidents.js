import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabase';

export function useIncidents(serviceType) {
  const [incidents, setIncidents] = useState([]);
  const [unroutedIncidents, setUnroutedIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newCount, setNewCount] = useState(0);
  const seenIds = useRef(new Set());
  const isFirstLoad = useRef(true);

  const fetchIncidents = useCallback(async () => {
    const { data, error } = await supabase
      .from('incidents')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (!error && data) {
      // Filter for this department using the services_needed array column
      const routed = serviceType 
        ? data.filter(i => i.services_needed && Array.isArray(i.services_needed) && i.services_needed.includes(serviceType))
        : data;
        
      // General / Unrouted incidents: services_needed is null, undefined, or empty array
      const unrouted = serviceType
        ? data.filter(i => !i.services_needed || !Array.isArray(i.services_needed) || i.services_needed.length === 0)
        : [];

      setIncidents(routed);
      setUnroutedIncidents(unrouted);

      if (isFirstLoad.current) {
        routed.forEach(i => seenIds.current.add(i.id));
        unrouted.forEach(i => seenIds.current.add(i.id));
        isFirstLoad.current = false;
      }
    }
    setLoading(false);
  }, [serviceType]);

  const sendBrowserNotification = useCallback((incident) => {
    if (Notification.permission !== 'granted') return;
    const sev = incident.severity_score || incident.final_severity || incident.severity || 'UNKNOWN';
    const n = new Notification(`🚨 AstraSOS — ${sev} Alert`, {
      body: incident.summary || `New ${sev} incident detected. Threat: ${incident.threat_type || 'Unknown'}`,
      icon: '/assets/app-mockup.png',
      tag: incident.id,
      requireInteraction: sev.toUpperCase() === 'CRITICAL',
    });
    setTimeout(() => n.close(), 15000);
  }, []);

  useEffect(() => {
    fetchIncidents();

    if (!serviceType) return;

    // FIX 8: Update realtime channel with a filter on services_needed array contains (cs)
    const channel = supabase
      .channel(`incidents-realtime-${serviceType}`)
      .on(
        'postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'incidents', 
          filter: `services_needed=cs.{${serviceType}}` 
        }, 
        (payload) => {
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            const incident = payload.new;
            const isNew = !seenIds.current.has(incident.id);

            setIncidents(prev => {
              const exists = prev.findIndex(i => i.id === incident.id);
              if (exists >= 0) {
                const updated = [...prev];
                updated[exists] = incident;
                return updated;
              }
              return [incident, ...prev];
            });

            // If it is now routed to this service, remove it from the unrouted list if present
            setUnroutedIncidents(prev => prev.filter(i => i.id !== incident.id));

            if (isNew && incident.status === 'ANALYZED') {
              seenIds.current.add(incident.id);
              setNewCount(c => c + 1);
              sendBrowserNotification(incident);
            }
          }
        }
      )
      .subscribe();

    return () => { 
      supabase.removeChannel(channel); 
    };
  }, [fetchIncidents, serviceType, sendBrowserNotification]);

  const clearNewCount = () => setNewCount(0);

  return { 
    incidents, 
    unroutedIncidents, 
    loading, 
    newCount, 
    clearNewCount, 
    refetch: fetchIncidents 
  };
}
