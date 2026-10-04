import IncidentCard from './IncidentCard';
import { Radar, RotateCcw } from 'lucide-react';

export default function IncidentList({ incidents, onAction, onSelect, onResetFilters, title }) {
  return (
    <div>
      {title && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: 8, margin: 0 }}>
            {title}
            <span style={{
              fontSize: '0.75rem',
              fontWeight: 600,
              color: '#6366f1',
              background: 'rgba(99, 102, 241, 0.12)',
              border: '1px solid rgba(99, 102, 241, 0.25)',
              padding: '2px 8px',
              borderRadius: 6,
            }}>
              {incidents.length}
            </span>
          </h2>
        </div>
      )}

      {incidents.length === 0 ? (
        <div className="glass-card" style={{
          textAlign: 'center',
          padding: '48px 24px',
          color: '#64748b',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
        }}>
          <div style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            background: 'rgba(99, 102, 241, 0.08)',
            border: '1px solid rgba(99, 102, 241, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Radar size={28} color="#6366f1" style={{ opacity: 0.7 }} />
          </div>
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#cbd5e1', marginBottom: 4 }}>
              No Incidents Found
            </h3>
            <p style={{ fontSize: '0.8rem', color: '#64748b', margin: 0 }}>
              No emergencies matching the active search parameters or filters.
            </p>
          </div>
          {onResetFilters && (
            <button
              onClick={onResetFilters}
              className="btn btn-secondary"
              style={{ padding: '6px 14px', fontSize: '0.75rem', marginTop: 4, gap: 6 }}
            >
              <RotateCcw size={12} /> Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {incidents.map((inc, i) => (
            <div key={inc._id || i} style={{ animationDelay: `${i * 0.04}s` }}>
              <IncidentCard
                incident={inc}
                onAction={onAction}
                onSelect={onSelect}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
