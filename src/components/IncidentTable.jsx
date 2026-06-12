import { useState } from 'react';

function getSeverityClass(severity) {
  switch ((severity || '').toUpperCase()) {
    case 'CRITICAL': return 'sev-critical';
    case 'HIGH': return 'sev-high';
    case 'MEDIUM': return 'sev-medium';
    default: return 'sev-low';
  }
}

function formatTime(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export default function IncidentTable({ incidents, loading, serviceColor }) {
  const [selected, setSelected] = useState(null);

  if (loading) {
    return (
      <>
        <style>{`
          @keyframes skeleton-pulse {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
          }
        `}</style>
        <div className="skeleton-container" style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '12px' }}>
          {[1, 2, 3].map(i => (
            <div key={i} className="skeleton-card" style={{
              background: 'rgba(30, 41, 59, 0.5)',
              border: '1px solid rgba(255, 255, 255, 0.05)',
              borderRadius: '12px',
              padding: '20px',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <div className="skeleton-shine" style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.03), transparent)',
                animation: 'skeleton-pulse 1.5s infinite'
              }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <div style={{ height: '14px', width: '120px', background: 'rgba(255,255,255,0.07)', borderRadius: '4px' }}></div>
                <div style={{ height: '18px', width: '70px', background: 'rgba(255,255,255,0.1)', borderRadius: '999px', marginLeft: 'auto' }}></div>
              </div>
              <div style={{ height: '16px', width: '220px', background: 'rgba(255,255,255,0.07)', borderRadius: '4px', marginBottom: '14px' }}></div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <div style={{ height: '20px', width: '85px', background: 'rgba(59,130,246,0.15)', borderRadius: '6px' }}></div>
                <div style={{ height: '20px', width: '85px', background: 'rgba(245,158,11,0.15)', borderRadius: '6px' }}></div>
              </div>
            </div>
          ))}
        </div>
      </>
    );
  }

  if (!incidents || !incidents.length) {
    return (
      <div className="dash-empty" style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '50px 20px',
        background: 'rgba(30, 41, 59, 0.25)',
        border: '1px dashed rgba(255, 255, 255, 0.08)',
        borderRadius: '16px',
        color: '#94A3B8',
        textAlign: 'center',
        marginTop: '12px'
      }}>
        <span style={{ fontSize: '28px', marginBottom: '12px' }}>📭</span>
        <p style={{ margin: 0, fontWeight: 600, fontSize: '15px' }}>No active incidents for your department</p>
        <span style={{ fontSize: '12px', color: '#64748B', marginTop: '8px' }}>
          Last checked: {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </span>
      </div>
    );
  }

  return (
    <>
      <div className="incident-table-wrap">
        <table className="incident-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Severity</th>
              <th>Threat Type</th>
              <th>Status</th>
              <th>Location</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {incidents.map(inc => (
              <tr key={inc.id} className={inc._isNew ? 'row-new' : ''}>
                <td className="td-time">{formatTime(inc.created_at)}</td>
                <td><span className={`sev-pill ${getSeverityClass(inc.final_severity || inc.severity)}`}>{inc.final_severity || inc.severity || 'PENDING'}</span></td>
                <td className="td-threat">
                  <div style={{ fontWeight: 600 }}>{inc.threat_type || '—'}</div>
                  {inc.services_needed && Array.isArray(inc.services_needed) && inc.services_needed.length > 0 && (
                    <div className="services-needed-row" style={{ display: 'flex', gap: '4px', marginTop: '4px', flexWrap: 'wrap' }}>
                      {inc.services_needed.map(s => (
                        <span key={s} className="service-mini-badge" style={{
                          fontSize: '10px',
                          padding: '1px 6px',
                          borderRadius: '4px',
                          fontWeight: 'bold',
                          background: s === 'hospital' ? 'rgba(59,130,246,0.1)' : s === 'police' ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)',
                          color: s === 'hospital' ? '#60A5FA' : s === 'police' ? '#FBBF24' : '#F87171',
                          border: `1px solid ${s === 'hospital' ? 'rgba(59,130,246,0.2)' : s === 'police' ? 'rgba(245,158,11,0.2)' : 'rgba(239,68,68,0.2)'}`
                        }}>
                          {s === 'hospital' ? '🏥 Hospital' : s === 'police' ? '🚓 Police' : '🚒 Fire'}
                        </span>
                      ))}
                    </div>
                  )}
                </td>
                <td><span className={`status-pill status-${(inc.status || '').toLowerCase()}`}>{inc.status || 'PENDING'}</span></td>
                <td className="td-loc">{inc.latitude ? `${Number(inc.latitude).toFixed(4)}, ${Number(inc.longitude).toFixed(4)}` : '—'}</td>
                <td><button className="btn-view" style={{ borderColor: serviceColor, color: serviceColor }} onClick={() => setSelected(inc)}>View</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ '--service-color': serviceColor }}>
            <button className="modal-close" onClick={() => setSelected(null)}>✕</button>
            <h2>Incident Details</h2>
            <div className="detail-grid">
              <div className="detail-item">
                <h4>Severity</h4>
                <p><span className={`sev-pill ${getSeverityClass(selected.final_severity || selected.severity)}`}>{selected.final_severity || selected.severity || 'PENDING'}</span></p>
              </div>
              <div className="detail-item">
                <h4>Threat Type</h4>
                <p>{selected.threat_type || '—'}</p>
              </div>
              <div className="detail-item">
                <h4>Severity Score</h4>
                <p>{(selected.severity_score ?? selected.fusion_score) != null ? `${(Number(selected.severity_score ?? selected.fusion_score) * 100).toFixed(0)}%` : '—'}</p>
              </div>
              <div className="detail-item">
                <h4>Status</h4>
                <p>{selected.status || 'PENDING'}</p>
              </div>
              <div className="detail-item">
                <h4>Location</h4>
                <p>{selected.latitude ? <a href={`https://maps.google.com/?q=${selected.latitude},${selected.longitude}`} target="_blank" rel="noreferrer" style={{color: serviceColor}}>{Number(selected.latitude).toFixed(4)}, {Number(selected.longitude).toFixed(4)}</a> : '—'}</p>
              </div>
              <div className="detail-item">
                <h4>Created</h4>
                <p>{formatTime(selected.created_at)}</p>
              </div>
            </div>

            {selected.services_needed && selected.services_needed.length > 0 && (
              <div className="detail-section">
                <h4>Services Dispatched</h4>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {selected.services_needed.map(s => (
                    <span key={s} className="sev-pill" style={{
                      background: s === 'hospital' ? 'rgba(59,130,246,.15)' : s === 'police' ? 'rgba(245,158,11,.15)' : 'rgba(239,68,68,.15)',
                      color: s === 'hospital' ? '#3B82F6' : s === 'police' ? '#F59E0B' : '#EF4444',
                      border: `1px solid ${s === 'hospital' ? 'rgba(59,130,246,.3)' : s === 'police' ? 'rgba(245,158,11,.3)' : 'rgba(239,68,68,.3)'}`
                    }}>
                      {s === 'hospital' ? '🏥 Hospital' : s === 'police' ? '🚔 Police' : '🚒 Fire'}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {selected.situation_details && (
              <div className="detail-section">
                <h4>Situation</h4>
                <p className="detail-summary" style={{ fontWeight: 600 }}>{selected.situation_details}</p>
              </div>
            )}

            {selected.summary && (
              <div className="detail-section">
                <h4>AI Summary</h4>
                <p className="detail-summary">{selected.summary}</p>
              </div>
            )}

            <div className="detail-grid" style={{ gridTemplateColumns: 'repeat(4,1fr)', marginTop: '16px' }}>
              <div className="detail-item">
                <h4>Stress Level</h4>
                <p>{(selected.stress_score || selected.stress_level) != null ? `${(Number(selected.stress_score || selected.stress_level) * 100).toFixed(0)}%` : '—'}</p>
              </div>
              <div className="detail-item">
                <h4>Emergency</h4>
                <p style={{ color: selected.is_emergency ? '#EF4444' : '#10B981' }}>{selected.is_emergency ? '⚠ YES' : '✓ No'}</p>
              </div>
              <div className="detail-item">
                <h4>Confidence</h4>
                <p>{selected.confidence != null ? `${(Number(selected.confidence) * 100).toFixed(0)}%` : '—'}</p>
              </div>
              <div className="detail-item">
                <h4>Action</h4>
                <p style={{ fontSize: '.85rem', fontWeight: 600 }}>{selected.recommended_action || '—'}</p>
              </div>
            </div>

            {selected.latitude && (
              <div className="detail-section">
                <h4>Location Preview</h4>
                <div style={{ width: '100%', height: '200px', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)', position: 'relative' }}>
                  <img 
                    src={`https://api.mapbox.com/styles/v1/mapbox/dark-v11/static/pin-s+ff0000(${selected.longitude},${selected.latitude})/${selected.longitude},${selected.latitude},15,0/600x200?access_token=${import.meta.env.VITE_MAPBOX_TOKEN}`} 
                    alt="Incident Location Map"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div style={{ position: 'absolute', bottom: '10px', right: '10px' }}>
                     <a href={`https://www.google.com/maps/search/?api=1&query=${selected.latitude},${selected.longitude}`} target="_blank" rel="noreferrer" className="btn-small" style={{ background: 'rgba(0,0,0,0.7)', padding: '5px 10px', borderRadius: '5px', fontSize: '10px', color: '#fff', textDecoration: 'none' }}>
                       Open Google Maps ↗
                     </a>
                  </div>
                </div>
              </div>
            )}

            {(selected.transcript || selected.transcription) && (
              <div className="detail-section">
                <h4>Transcript</h4>
                <pre className="detail-transcript">{selected.transcript || selected.transcription}</pre>
              </div>
            )}
            {selected.audio_url && (
              <div className="detail-section audio-section">
                <h4>Audio Recording</h4>
                <audio controls src={selected.audio_url} style={{ width: '100%' }} />
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
