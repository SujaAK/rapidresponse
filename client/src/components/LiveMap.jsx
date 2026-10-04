import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import StatusBadge from './StatusBadge';
import 'leaflet/dist/leaflet.css';

// Severity color palette
const SEVERITY_CONFIG = {
  critical: { color: '#f43f5e', ring: 'radar-pulse-ring', radius: 1200 },
  high: { color: '#f59e0b', ring: 'radar-pulse-ring radar-pulse-ring-warning', radius: 800 },
  medium: { color: '#0ea5e9', ring: '', radius: 0 },
  low: { color: '#10b981', ring: '', radius: 0 },
};

// SVG Icon paths for sharp tactical markers
const SVG_ICONS = {
  fire: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  medical: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M12 5v14"/><path d="M5 12h14"/>',
  flood: '<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
  earthquake: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  infrastructure: '<rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M8 10h.01"/><path d="M16 10h.01"/><path d="M8 14h.01"/><path d="M16 14h.01"/>',
  other: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
};

function createTacticalMarkerIcon(severity, type) {
  const config = SEVERITY_CONFIG[severity] || SEVERITY_CONFIG.medium;
  const path = SVG_ICONS[type] || SVG_ICONS.other;
  const isUrgent = severity === 'critical' || severity === 'high';

  const html = `
    <div style="position: relative; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center;">
      ${isUrgent ? `<div class="${config.ring}"></div>` : ''}
      <div style="
        width: 30px;
        height: 30px;
        border-radius: 8px;
        background: #0f172a;
        border: 1.5px solid ${config.color};
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.6), 0 0 10px ${config.color}40;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: transform 0.15s ease;
      ">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="${config.color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          ${path}
        </svg>
      </div>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'tactical-marker',
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -18],
  });
}

function FitBounds({ incidents }) {
  const map = useMap();
  useEffect(() => {
    const coords = incidents
      .filter((i) => i.location?.coordinates?.[1] && i.location?.coordinates?.[0])
      .map((i) => [i.location.coordinates[1], i.location.coordinates[0]]);
    if (coords.length > 0) {
      map.fitBounds(coords, { padding: [50, 50], maxZoom: 14 });
    }
  }, [incidents, map]);
  return null;
}

export default function LiveMap({ incidents = [], onMarkerClick, style }) {
  const defaultCenter = [28.6139, 77.2090];

  const validIncidents = incidents.filter(
    (i) => i.location?.coordinates?.[1] && i.location?.coordinates?.[0]
  );

  return (
    <div className="card-elevated" style={{ position: 'relative', overflow: 'hidden', ...style }}>
      {/* Tactical HUD Header */}
      <div style={{
        position: 'absolute',
        top: 14,
        left: 14,
        zIndex: 500,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        pointerEvents: 'none',
      }}>
        <div style={{
          background: 'rgba(15, 23, 42, 0.92)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '6px 12px',
          borderRadius: 6,
          fontSize: '0.72rem',
          fontWeight: 600,
          color: '#e2e8f0',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
          letterSpacing: '0.04em',
        }}>
          <span style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: '#10b981',
            boxShadow: '0 0 6px #10b981',
          }} />
          <span className="mono-tag">GEO-DISPATCH · {validIncidents.length} NODES</span>
        </div>
      </div>

      {/* Map Legend */}
      <div style={{
        position: 'absolute',
        bottom: 14,
        left: 14,
        zIndex: 500,
        background: 'rgba(15, 23, 42, 0.92)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        padding: '5px 12px',
        borderRadius: 6,
        display: 'flex',
        gap: 12,
        fontSize: '0.7rem',
        color: '#94a3b8',
        pointerEvents: 'none',
        letterSpacing: '0.03em',
      }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 6, height: 6, borderRadius: 2, background: '#f43f5e' }} /> Critical
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 6, height: 6, borderRadius: 2, background: '#f59e0b' }} /> High
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 6, height: 6, borderRadius: 2, background: '#0ea5e9' }} /> Medium
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 6, height: 6, borderRadius: 2, background: '#10b981' }} /> Low
        </span>
      </div>

      <MapContainer
        center={defaultCenter}
        zoom={5}
        style={{ height: '100%', minHeight: 450, width: '100%' }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds incidents={validIncidents} />

        {validIncidents.map((inc) => {
          const lat = inc.location.coordinates[1];
          const lng = inc.location.coordinates[0];
          const config = SEVERITY_CONFIG[inc.severity] || SEVERITY_CONFIG.medium;

          return (
            <div key={inc._id}>
              {inc.severity === 'critical' && inc.status !== 'resolved' && (
                <Circle
                  center={[lat, lng]}
                  radius={config.radius}
                  pathOptions={{
                    color: '#f43f5e',
                    fillColor: '#f43f5e',
                    fillOpacity: 0.1,
                    weight: 1,
                    dashArray: '4, 4',
                  }}
                />
              )}

              <Marker
                position={[lat, lng]}
                icon={createTacticalMarkerIcon(inc.severity, inc.type)}
                eventHandlers={{
                  click: () => onMarkerClick?.(inc),
                }}
              >
                <Popup>
                  <div style={{ minWidth: 220, padding: 4 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span className="mono-tag" style={{ color: '#94a3b8', fontSize: '0.72rem' }}>
                        {inc.trackingId}
                      </span>
                      <StatusBadge type="severity" value={inc.severity} />
                    </div>

                    <strong style={{ fontSize: '0.9rem', color: '#f8fafc', display: 'block', marginBottom: 4 }}>
                      {inc.title}
                    </strong>

                    <p style={{ fontSize: '0.78rem', color: '#94a3b8', margin: '0 0 10px 0', lineHeight: 1.4 }}>
                      {inc.location?.address || 'Coordinates marked on radar'}
                    </p>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <StatusBadge type="status" value={inc.status} />
                      <button
                        onClick={() => onMarkerClick?.(inc)}
                        className="btn btn-secondary"
                        style={{ padding: '4px 10px', fontSize: '0.72rem' }}
                      >
                        Inspect
                      </button>
                    </div>
                  </div>
                </Popup>
              </Marker>
            </div>
          );
        })}
      </MapContainer>
    </div>
  );
}