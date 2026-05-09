import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabase';

export function useIncidents(serviceType) {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newCount, setNewCount] = useState(0);
  const seenIds = useRef(new Set());
  const isFirstLoad = useRef(true);

  const filterForService = useCallback((incident) => {
    const severity = (incident.final_severity || incident.severity || '').toUpperCase();

    // CRITICAL incidents go to ALL services
    if (severity === 'CRITICAL') return true;

    // NEW: Use AI-assigned services_needed array if available (v3.0 data)
    const servicesNeeded = incident.services_needed;
    if (servicesNeeded && Array.isArray(servicesNeeded) && servicesNeeded.length > 0) {
      return servicesNeeded.includes(serviceType);
    }

    // FALLBACK: Keyword-based filtering for older incidents without services_needed
    const type = (incident.threat_type || '').toLowerCase();
    const summary = (incident.summary || '').toLowerCase();
    const transcript = (incident.transcript || incident.transcription || '').toLowerCase();
    const combined = type + ' ' + summary + ' ' + transcript;

    switch (serviceType) {
      case 'hospital':
        return /medical|injury|accident|ambulance|health|hurt|bleed|unconscious|heart|breath|pain|dying|broken|overdose/.test(combined);
      case 'police':
        return /assault|stalk|robb|theft|crime|murder|kidnap|threat|weapon|gun|knife|attack|pursuit|fight|armed|violent|shoot/.test(combined);
      case 'fire':
        return /fire|flame|burn|explo|hazard|smoke|gas|chemical|rescue|trapped|collapse/.test(combined);
      default:
        return true;
    }
  }, [serviceType]);

  const fetchIncidents = useCallback(async () => {
    const { data, error } = await supabase
      .from('incidents')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (!error && data) {
      const filtered = serviceType ? data.filter(filterForService) : data;
      setIncidents(filtered);
      if (isFirstLoad.current) {
        filtered.forEach(i => seenIds.current.add(i.id));
        isFirstLoad.current = false;
      }
    }
    setLoading(false);
  }, [serviceType, filterForService]);

  const sendBrowserNotification = useCallback((incident) => {
    if (Notification.permission !== 'granted') return;
    const sev = incident.severity || 'UNKNOWN';
    const n = new Notification(`🚨 AstraSOS — ${sev} Alert`, {
      body: incident.summary || `New ${sev} incident detected. Threat: ${incident.threat_type || 'Unknown'}`,
      icon: '/assets/app-mockup.png',
      tag: incident.id,
      requireInteraction: sev === 'CRITICAL',
    });
    setTimeout(() => n.close(), 15000);
  }, []);

  useEffect(() => {
    fetchIncidents();

    const channel = supabase
      .channel('incidents-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'incidents' }, (payload) => {
        if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
          const incident = payload.new;
          const isNew = !seenIds.current.has(incident.id);
          const passes = !serviceType || filterForService(incident);

          if (passes) {
            setIncidents(prev => {
              const exists = prev.findIndex(i => i.id === incident.id);
              if (exists >= 0) {
                const updated = [...prev];
                updated[exists] = incident;
                return updated;
              }
              return [incident, ...prev];
            });

            if (isNew && incident.status === 'ANALYZED') {
              seenIds.current.add(incident.id);
              setNewCount(c => c + 1);
              sendBrowserNotification(incident);
            }
          }
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [fetchIncidents, serviceType, filterForService, sendBrowserNotification]);

  const clearNewCount = () => setNewCount(0);

  return { incidents, loading, newCount, clearNewCount, refetch: fetchIncidents };
}
