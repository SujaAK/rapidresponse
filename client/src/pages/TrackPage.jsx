import { API_URL } from '../config';
import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Search, Loader, CheckCircle2, Clock, Truck, Radio, 
  MapPin, Shield, Copy, Check 
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { io } from 'socket.io-client';

const STATUS_STEPS = [
  { key: 'open', label: 'Report Received', icon: Radio, desc: 'Incident ingested into priority queue and geo-indexed.' },
  { key: 'dispatched', label: 'Unit Dispatched', icon: Truck, desc: 'Nearest emergency response unit assigned and en route.' },
  { key: 'in_progress', label: 'Active Response', icon: Clock, desc: 'Emergency personnel on-scene executing rescue protocols.' },
  { key: 'resolved', label: 'Incident Resolved', icon: CheckCircle2, desc: 'Threat neutralized, sector stabilized and case closed.' },
];

export default function TrackPage() {
  const [searchParams] = useSearchParams();
  const [trackingId, setTrackingId] = useState(searchParams.get('id') || '');
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const search = useCallback(async (id) => {
    const tid = (id !== undefined ? id : trackingId).trim();
    if (!tid) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(API_URL + `/api/track/${tid}`);
      if (!res.ok) throw new Error('Not found');
      const data = await res.json();
      setIncident(data);
    } catch {
      setError('No registered incident found matching that tracking code.');
      setIncident(null);
    } finally {
      setLoading(false);
    }
  }, [trackingId]);

  useEffect(() => {
    const id = searchParams.get('id');
    if (id) {
      setTrackingId(id);
      search(id);
    }
  }, [searchParams, search]);

  useEffect(() => {
    if (!incident?.trackingId) return;
    const socket = io(API_URL || window.location.origin);
    socket.emit('track:join', incident.trackingId);
    socket.on('incident:updated', (updated) => {
      if (updated.trackingId === incident.trackingId) {
        setIncident(updated);
      }
    });
    return () => socket.disconnect();
  }, [incident?.trackingId]);

  const currentStepIndex = incident
    ? STATUS_STEPS.findIndex((s) => s.key === incident.status)
    : -1;

  const copyId = () => {
    if (!incident?.trackingId) return;
    navigator.clipboard.writeText(incident.trackingId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '40px 24px 80px', width: '100%' }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <span className="mono-tag" style={{
            color: '#38bdf8',
            background: 'rgba(56, 189, 248, 0.1)',
            border: '1px solid rgba(56, 189, 248, 0.25)',
            padding: '2px 8px',
            borderRadius: 4,
            fontWeight: 600,
          }}>
            INCIDENT TELEMETRY
          </span>
          <span style={{ fontSize: '0.78rem', color: '#64748b' }}>PUBLIC VERIFICATION PORTAL</span>
        </div>

        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#f8fafc', margin: '0 0 6px 0', letterSpacing: '-0.02em' }}>
          Real-Time Incident Tracker
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.5, margin: 0 }}>
          Enter your unique tracking code to inspect live dispatch status and on-scene updates.
        </p>
      </div>

      {/* Query Bar */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 28 }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          <input
            className="input mono-tag"
            placeholder="Enter tracking code (e.g. RR-9A8B7C)"
            value={trackingId}
            onChange={(e) => setTrackingId(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && search()}
            style={{ paddingLeft: 36, fontSize: '0.88rem' }}
          />
        </div>
        <button
          onClick={() => search()}
          className="btn btn-primary"
          disabled={loading}
          style={{ padding: '0 20px' }}
        >
          {loading ? <Loader size={16} className="animate-spin" /> : 'Query Status'}
        </button>
      </div>

      {error && (
        <div className="card-elevated" style={{
          padding: '16px 20px',
          color: '#fda4af',
          background: 'rgba(244, 63, 94, 0.08)',
          border: '1px solid rgba(244, 63, 94, 0.25)',
          borderRadius: 8,
          fontSize: '0.88rem',
        }}>
          {error}
        </div>
      )}

      {incident && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Incident Ledger Card */}
          <div className="card-elevated" style={{ padding: '22px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span className="mono-tag" style={{ color: '#38bdf8', fontWeight: 600 }}>
                    {incident.trackingId}
                  </span>
                  <button
                    type="button"
                    onClick={copyId}
                    style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', padding: 2, display: 'flex' }}
                    title="Copy tracking code"
                  >
                    {copied ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                  </button>
                </div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#f8fafc', margin: 0 }}>
                  {incident.title}
                </h2>
              </div>
              <StatusBadge type="severity" value={incident.severity} />
            </div>

            {incident.description && (
              <p style={{ fontSize: '0.88rem', color: '#94a3b8', lineHeight: 1.6, margin: '0 0 14px 0' }}>
                {incident.description}
              </p>
            )}

            {incident.location?.address && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: '#cbd5e1' }}>
                <MapPin size={14} color="#f43f5e" />
                <span>{incident.location.address}</span>
              </div>
            )}
          </div>

          {/* Stepper Timeline */}
          <div className="card-elevated" style={{ padding: '24px' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 20 }}>
              Dispatch Progression
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {STATUS_STEPS.map((step, i) => {
                const isCompleted = i <= currentStepIndex;
                const isCurrent = i === currentStepIndex;
                const StepIcon = step.icon;

                return (
                  <div key={step.key} style={{ display: 'flex', gap: 16 }}>
                    {/* Node line */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 32 }}>
                      <div style={{
                        width: 30,
                        height: 30,
                        borderRadius: 6,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: isCompleted ? (isCurrent ? '#2563eb' : '#0f172a') : '#090d16',
                        color: isCompleted ? '#ffffff' : '#64748b',
                        border: isCurrent
                          ? '1px solid #3b82f6'
                          : isCompleted
                          ? '1px solid #2563eb'
                          : '1px solid rgba(255, 255, 255, 0.08)',
                      }}>
                        <StepIcon size={14} />
                      </div>
                      {i < STATUS_STEPS.length - 1 && (
                        <div style={{
                          width: 2,
                          height: 36,
                          background: isCompleted ? 'rgba(37, 99, 235, 0.4)' : 'rgba(255, 255, 255, 0.06)',
                        }} />
                      )}
                    </div>

                    {/* Content */}
                    <div style={{ paddingBottom: 20 }}>
                      <div style={{
                        fontWeight: 600,
                        fontSize: '0.88rem',
                        color: isCompleted ? '#f8fafc' : '#64748b',
                      }}>
                        {step.label}
                      </div>
                      <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '2px 0 0 0', lineHeight: 1.4 }}>
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
