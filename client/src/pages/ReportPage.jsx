import { API_URL } from '../config';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Send, MapPin, Loader, Shield, Flame, HeartPulse, 
  Waves, Activity, Building2, AlertCircle, CheckCircle2 
} from 'lucide-react';
import VoiceRecorder from '../components/VoiceRecorder';
import { useToast } from '../components/Toast';

const CATEGORIES = [
  { value: 'fire', label: 'Fire Outbreak', icon: Flame, color: '#f43f5e' },
  { value: 'medical', label: 'Medical Emergency', icon: HeartPulse, color: '#ec4899' },
  { value: 'flood', label: 'Flood / Inundation', icon: Waves, color: '#38bdf8' },
  { value: 'earthquake', label: 'Seismic / Collapse', icon: Activity, color: '#fb923c' },
  { value: 'infrastructure', label: 'Infrastructure Failure', icon: Building2, color: '#facc15' },
  { value: 'other', label: 'General Hazard', icon: AlertCircle, color: '#94a3b8' },
];

const SEVERITIES = [
  { value: 'low', label: 'Low', desc: 'Non-life threat / Routine', color: '#10b981' },
  { value: 'medium', label: 'Medium', desc: 'Active hazard / Controlled', color: '#0ea5e9' },
  { value: 'high', label: 'High', desc: 'Imminent danger / Fast spread', color: '#f59e0b' },
  { value: 'critical', label: 'Critical', desc: 'Immediate life threat / Rescue', color: '#f43f5e' },
];

export default function ReportPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    type: 'fire',
    severity: 'medium',
    reporterName: '',
    reporterPhone: '',
    location: { type: 'Point', coordinates: [0, 0], address: '' },
  });

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));
  const updateLocation = (field, value) =>
    setForm((f) => ({ ...f, location: { ...f.location, [field]: value } }));

  const detectLocation = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported on this device', 'error');
      return;
    }
    setDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({
          ...f,
          location: {
            ...f.location,
            type: 'Point',
            coordinates: [pos.coords.longitude, pos.coords.latitude],
          },
        }));
        setDetectingLocation(false);
        showToast('GPS coordinates locked', 'success', 2500);
      },
      () => {
        showToast('Could not acquire GPS — specify address manually', 'error');
        setDetectingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      showToast('Please provide an incident title or summary', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(API_URL + '/api/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Request failed');
      const data = await res.json();
      showToast('Emergency incident dispatched — loading tracker', 'success', 2500);
      navigate(`/track?id=${data.trackingId}`);
    } catch (err) {
      showToast('Failed to dispatch report — check connectivity', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTranscription = (text) => {
    setForm((f) => ({
      ...f,
      description: f.description ? f.description + ' ' + text : text,
    }));
  };

  const hasCoords = form.location.coordinates[0] !== 0 || form.location.coordinates[1] !== 0;

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '40px 24px 80px', width: '100%' }}>
      {/* Terminal Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <span className="mono-tag" style={{
            color: '#f43f5e',
            background: 'rgba(244, 63, 94, 0.1)',
            border: '1px solid rgba(244, 63, 94, 0.25)',
            padding: '3px 8px',
            borderRadius: 4,
            fontWeight: 700,
          }}>
            EMERGENCY INTAKE
          </span>
          <span style={{ fontSize: '0.8rem', color: '#64748b' }}>CAD-INTAKE TERMINAL v2.4</span>
        </div>

        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#f8fafc', margin: '0 0 6px 0', letterSpacing: '-0.02em' }}>
          File Emergency Incident Report
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.5, margin: 0 }}>
          Transmit crisis parameters directly into the live responder queue. Voice transcription and GPS telemetry supported.
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {/* Step 1: Category Selection */}
        <div>
          <label style={sectionLabelStyle}>1. Emergency Category</label>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
            gap: 10,
          }}>
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isSelected = form.type === cat.value;
              return (
                <button
                  type="button"
                  key={cat.value}
                  onClick={() => update('type', cat.value)}
                  style={{
                    background: isSelected ? 'rgba(37, 99, 235, 0.12)' : '#0d1524',
                    border: isSelected ? '1px solid #3b82f6' : '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: 8,
                    padding: '12px 10px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 8,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{
                    width: 32,
                    height: 32,
                    borderRadius: 6,
                    background: isSelected ? 'rgba(37, 99, 235, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: cat.color,
                  }}>
                    <Icon size={18} />
                  </div>
                  <span style={{
                    fontSize: '0.75rem',
                    fontWeight: 500,
                    color: isSelected ? '#f8fafc' : '#94a3b8',
                    textAlign: 'center',
                    lineHeight: 1.2,
                  }}>
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Urgency Selection */}
        <div>
          <label style={sectionLabelStyle}>2. Urgency Level</label>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: 10,
          }}>
            {SEVERITIES.map((sev) => {
              const isSelected = form.severity === sev.value;
              return (
                <button
                  type="button"
                  key={sev.value}
                  onClick={() => update('severity', sev.value)}
                  style={{
                    background: isSelected ? `${sev.color}15` : '#0d1524',
                    border: isSelected ? `1px solid ${sev.color}` : '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: 8,
                    padding: '12px 14px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <span style={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      background: sev.color,
                      boxShadow: isSelected ? `0 0 8px ${sev.color}` : 'none',
                    }} />
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: isSelected ? '#f8fafc' : '#cbd5e1' }}>
                      {sev.label}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b', lineHeight: 1.3 }}>
                    {sev.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3: Title & Description */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={sectionLabelStyle}>3. Incident Summary *</label>
            <input
              className="input"
              placeholder="e.g. Structural fire at commercial warehouse, multiple workers trapped"
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              required
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label style={{ ...sectionLabelStyle, margin: 0 }}>Detailed Briefing</label>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Voice transcription supported</span>
            </div>
            <textarea
              className="input"
              placeholder="Provide exact details: visible smoke/fire, injured persons, blocked roads, hazardous chemical leaks…"
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              rows={4}
            />
            <div style={{ marginTop: 10 }}>
              <VoiceRecorder onTranscription={handleTranscription} />
            </div>
          </div>
        </div>

        {/* Step 4: Geographic Coordinates */}
        <div className="card-elevated" style={{ padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <label style={{ ...sectionLabelStyle, margin: 0 }}>4. Geographic Location</label>
              {hasCoords && (
                <span className="mono-tag" style={{
                  color: '#10b981',
                  background: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(16, 185, 129, 0.25)',
                  padding: '2px 6px',
                  borderRadius: 4,
                  fontSize: '0.7rem',
                }}>
                  GPS LOCKED
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={detectLocation}
              disabled={detectingLocation}
              className="btn btn-secondary"
              style={{ padding: '6px 12px', fontSize: '0.78rem' }}
            >
              {detectingLocation ? <Loader size={13} className="animate-spin" /> : <MapPin size={13} color="#f43f5e" />}
              {detectingLocation ? 'Acquiring GPS…' : 'Acquire GPS Fix'}
            </button>
          </div>

          <input
            className="input"
            placeholder="Street address, building name, or intersection"
            value={form.location.address}
            onChange={(e) => updateLocation('address', e.target.value)}
            style={{ marginBottom: 12 }}
          />

          <div className="form-grid-2">
            <input
              className="input mono-tag"
              type="number"
              step="any"
              placeholder="Latitude (e.g. 28.6139)"
              value={form.location.coordinates[1] || ''}
              onChange={(e) => updateLocation('coordinates', [form.location.coordinates[0], parseFloat(e.target.value) || 0])}
            />
            <input
              className="input mono-tag"
              type="number"
              step="any"
              placeholder="Longitude (e.g. 77.2090)"
              value={form.location.coordinates[0] || ''}
              onChange={(e) => updateLocation('coordinates', [parseFloat(e.target.value) || 0, form.location.coordinates[1]])}
            />
          </div>
        </div>

        {/* Step 5: Reporter Contact */}
        <div className="form-grid-2">
          <div>
            <label style={sectionLabelStyle}>Reporter Name</label>
            <input
              className="input"
              placeholder="Optional (e.g. Sarah Jenkins)"
              value={form.reporterName}
              onChange={(e) => update('reporterName', e.target.value)}
            />
          </div>
          <div>
            <label style={sectionLabelStyle}>Contact Number</label>
            <input
              className="input mono-tag"
              placeholder="Optional (e.g. +1 555 0192)"
              value={form.reporterPhone}
              onChange={(e) => update('reporterPhone', e.target.value)}
            />
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary"
          style={{ padding: '14px 24px', fontSize: '0.95rem', marginTop: 8 }}
        >
          {submitting ? (
            <><Loader size={16} className="animate-spin" /> Dispathing Emergency Incident…</>
          ) : (
            <><Send size={16} /> Transmit Emergency Dispatch</>
          )}
        </button>
      </form>
    </div>
  );
}

const sectionLabelStyle = {
  display: 'block',
  fontSize: '0.78rem',
  fontWeight: 600,
  color: '#94a3b8',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  marginBottom: 8,
};
