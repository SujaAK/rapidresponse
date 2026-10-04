import { useEffect, useState } from 'react';
import { 
  X, MapPin, Clock, User, Phone, ExternalLink, Trash2, 
  CheckCircle2, ArrowRight, Copy, Check, AlertTriangle, Shield,
  Flame, HeartPulse, Waves, Activity, Building2, AlertCircle
} from 'lucide-react';
import StatusBadge from './StatusBadge';

const STATUS_PROGRESSION = {
  open: { next: 'dispatched', label: 'Dispatch Responder Unit' },
  dispatched: { next: 'in_progress', label: 'Commence On-Site Response' },
  in_progress: { next: 'resolved', label: 'Mark Incident Resolved' },
};

const CATEGORY_MAP = {
  flood: { icon: Waves, color: '#38bdf8', label: 'Flood Emergency' },
  earthquake: { icon: Activity, color: '#fb923c', label: 'Earthquake / Seismic' },
  fire: { icon: Flame, color: '#f43f5e', label: 'Fire Incident' },
  medical: { icon: HeartPulse, color: '#ec4899', label: 'Medical Emergency' },
  infrastructure: { icon: Building2, color: '#facc15', label: 'Critical Infrastructure' },
  other: { icon: AlertCircle, color: '#94a3b8', label: 'General Emergency' },
};

export default function IncidentDetailModal({ incident, onClose, onStatusChange, onDelete }) {
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!incident) return null;

  const lat = incident.location?.coordinates?.[1];
  const lng = incident.location?.coordinates?.[0];
  const hasCoords = lat != null && lng != null && (lat !== 0 || lng !== 0);
  const googleMapsUrl = hasCoords ? `https://www.google.com/maps?q=${lat},${lng}` : null;
  const flow = STATUS_PROGRESSION[incident.status];
  const cat = CATEGORY_MAP[incident.type] || CATEGORY_MAP.other;
  const CategoryIcon = cat.icon;

  const copyTrackingId = () => {
    navigator.clipboard.writeText(incident.trackingId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setDeleting(true);
    await onDelete?.(incident._id);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span className="mono-tag" style={{
                color: '#38bdf8',
                background: 'rgba(56, 189, 248, 0.1)',
                border: '1px solid rgba(56, 189, 248, 0.25)',
                padding: '3px 8px',
                borderRadius: 4,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}>
                <Shield size={12} /> {incident.trackingId}
              </span>
              <button
                type="button"
                onClick={copyTrackingId}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#64748b',
                  cursor: 'pointer',
                  padding: 2,
                  display: 'flex',
                }}
                title="Copy tracking ID"
              >
                {copied ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
              </button>
              <StatusBadge type="severity" value={incident.severity} />
            </div>

            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#f8fafc', margin: 0, lineHeight: 1.3 }}>
              {incident.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="btn btn-ghost"
            style={{ padding: '6px 8px', borderRadius: 6 }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Status Tracker Bar */}
          <div style={{
            background: '#090d16',
            borderRadius: 8,
            padding: '12px 16px',
            border: '1px solid rgba(255,255,255,0.06)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <div>
              <span style={{ fontSize: '0.7rem', color: '#64748b', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3 }}>
                STATUS
              </span>
              <StatusBadge type="status" value={incident.status} />
            </div>

            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.7rem', color: '#64748b', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3 }}>
                CATEGORY
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: '#cbd5e1' }}>
                <CategoryIcon size={14} color={cat.color} />
                <span>{cat.label}</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
              Incident Description
            </span>
            <div style={{
              background: '#090d16',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: 8,
              padding: 14,
              color: '#e2e8f0',
              fontSize: '0.88rem',
              lineHeight: 1.6,
              whiteSpace: 'pre-wrap',
            }}>
              {incident.description || 'No detailed briefing text provided with this report.'}
            </div>
          </div>

          {/* Location Details */}
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
              Geographic Coordinates
            </span>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: '#090d16',
              borderRadius: 8,
              padding: '12px 16px',
              border: '1px solid rgba(255,255,255,0.06)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <MapPin size={18} color="#f43f5e" />
                <div>
                  <div style={{ fontSize: '0.88rem', color: '#f1f5f9', fontWeight: 500 }}>
                    {incident.location?.address || 'Unnamed Sector'}
                  </div>
                  {hasCoords && (
                    <div className="mono-tag" style={{ color: '#64748b', marginTop: 2 }}>
                      LAT: {lat.toFixed(5)} · LNG: {lng.toFixed(5)}
                    </div>
                  )}
                </div>
              </div>

              {googleMapsUrl && (
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.75rem', gap: 6 }}
                >
                  Navigate <ExternalLink size={12} />
                </a>
              )}
            </div>
          </div>

          {/* Reporter Info & Timestamp */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{
              background: '#090d16',
              borderRadius: 8,
              padding: '12px 14px',
              border: '1px solid rgba(255,255,255,0.06)',
            }}>
              <span style={{ fontSize: '0.7rem', color: '#64748b', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
                Reporter Information
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: '#cbd5e1' }}>
                <User size={13} color="#94a3b8" />
                <span>{incident.reporterName || 'Anonymous Citizen'}</span>
              </div>
              {incident.reporterPhone && (
                <a
                  href={`tel:${incident.reporterPhone}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: '0.78rem',
                    color: '#38bdf8',
                    marginTop: 6,
                    textDecoration: 'none',
                  }}
                >
                  <Phone size={11} /> {incident.reporterPhone}
                </a>
              )}
            </div>

            <div style={{
              background: '#090d16',
              borderRadius: 8,
              padding: '12px 14px',
              border: '1px solid rgba(255,255,255,0.06)',
            }}>
              <span style={{ fontSize: '0.7rem', color: '#64748b', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
                Queue Timestamp
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: '#cbd5e1' }}>
                <Clock size={13} color="#94a3b8" />
                <span>{new Date(incident.createdAt).toLocaleString()}</span>
              </div>
              {incident.priorityScore != null && (
                <div className="mono-tag" style={{ color: '#f59e0b', marginTop: 4 }}>
                  QUEUE SCORE: {incident.priorityScore}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div style={{
          padding: '16px 24px',
          borderTop: '1px solid rgba(255,255,255,0.08)',
          background: '#090d16',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
        }}>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            style={{
              background: confirmDelete ? 'rgba(244, 63, 94, 0.15)' : 'transparent',
              border: confirmDelete ? '1px solid #f43f5e' : '1px solid transparent',
              color: confirmDelete ? '#fda4af' : '#64748b',
              borderRadius: 6,
              padding: '7px 12px',
              fontSize: '0.78rem',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {confirmDelete ? (
              <><AlertTriangle size={13} color="#f43f5e" /> Confirm Removal?</>
            ) : (
              <><Trash2 size={13} /> Remove</>
            )}
          </button>

          <div style={{ display: 'flex', gap: 10 }}>
            {flow && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onStatusChange?.(incident, flow.next);
                  onClose();
                }}
                style={{ padding: '8px 18px', fontSize: '0.84rem' }}
              >
                {flow.label} <ArrowRight size={14} />
              </button>
            )}

            {incident.status === 'resolved' && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                color: '#10b981',
                fontSize: '0.82rem',
                fontWeight: 600,
                padding: '6px 14px',
              }}>
                <CheckCircle2 size={15} /> Case Closed
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
