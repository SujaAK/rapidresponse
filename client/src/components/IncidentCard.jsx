import { MapPin, Clock, User, ArrowRight, Flame, HeartPulse, Waves, Activity, Building2, AlertCircle, Eye } from 'lucide-react';
import StatusBadge from './StatusBadge';

const CATEGORY_MAP = {
  flood: { icon: Waves, color: '#38bdf8', label: 'Flood' },
  earthquake: { icon: Activity, color: '#fb923c', label: 'Earthquake' },
  fire: { icon: Flame, color: '#f43f5e', label: 'Fire Incident' },
  medical: { icon: HeartPulse, color: '#ec4899', label: 'Medical Emergency' },
  infrastructure: { icon: Building2, color: '#facc15', label: 'Infrastructure' },
  other: { icon: AlertCircle, color: '#94a3b8', label: 'Incident' },
};

const STATUS_FLOW = {
  open: { next: 'dispatched', label: 'Dispatch' },
  dispatched: { next: 'in_progress', label: 'Start Response' },
  in_progress: { next: 'resolved', label: 'Resolve' },
};

export default function IncidentCard({ incident, onAction, onSelect }) {
  const timeAgo = getTimeAgo(incident.createdAt);
  const flow = STATUS_FLOW[incident.status];
  const cat = CATEGORY_MAP[incident.type] || CATEGORY_MAP.other;
  const CategoryIcon = cat.icon;

  return (
    <div
      className="glass-card"
      onClick={() => onSelect?.(incident)}
      style={{
        padding: '16px 18px',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        cursor: onSelect ? 'pointer' : 'default',
        position: 'relative',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <div style={{
            width: 34,
            height: 34,
            borderRadius: 8,
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: cat.color,
            flexShrink: 0,
            marginTop: 1,
          }}>
            <CategoryIcon size={18} />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
              <span className="mono-tag" style={{ color: '#94a3b8', fontWeight: 600 }}>
                {incident.trackingId}
              </span>
              <span style={{ fontSize: '0.72rem', color: '#64748b' }}>·</span>
              <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {cat.label}
              </span>
            </div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#f8fafc', lineHeight: 1.35, margin: 0 }}>
              {incident.title}
            </h3>
          </div>
        </div>

        <StatusBadge type="severity" value={incident.severity} />
      </div>

      {/* Description */}
      {incident.description && (
        <p style={{
          fontSize: '0.84rem',
          color: '#94a3b8',
          lineHeight: 1.5,
          margin: 0,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}>
          {incident.description}
        </p>
      )}

      {/* Metadata Bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: '0.76rem', color: '#64748b', alignItems: 'center' }}>
        {incident.location?.address && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#94a3b8' }}>
            <MapPin size={13} color="#f43f5e" /> {incident.location.address}
          </span>
        )}
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <Clock size={13} /> {timeAgo}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <User size={13} /> {incident.reporterName || 'Anonymous'}
        </span>
      </div>

      {/* Footer Actions */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 8,
        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <StatusBadge type="status" value={incident.status} />
          {incident.priorityScore != null && (
            <span className="mono-tag" style={{ color: '#64748b', fontSize: '0.72rem' }}>
              PRIORITY: {incident.priorityScore}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {onAction && flow && (
            <button
              className="btn btn-primary"
              style={{ padding: '5px 12px', fontSize: '0.78rem', height: 28 }}
              onClick={(e) => {
                e.stopPropagation();
                onAction(incident, flow.next);
              }}
            >
              {flow.label} <ArrowRight size={13} />
            </button>
          )}

          {onSelect && (
            <button
              type="button"
              className="btn btn-secondary"
              style={{ padding: '5px 8px', height: 28 }}
              title="Inspect details"
            >
              <Eye size={13} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function getTimeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
