import { API_URL } from '../config';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { io } from 'socket.io-client';
import { 
  RefreshCw, Filter, Search, Download, Volume2, VolumeX, 
  LogOut, Shield, Radio, AlertOctagon, CheckCircle2, 
  Clock, Map, List, Columns, User
} from 'lucide-react';
import IncidentList from '../components/IncidentList';
import LiveMap from '../components/LiveMap';
import IncidentDetailModal from '../components/IncidentDetailModal';
import { IncidentListSkeleton } from '../components/Skeleton';
import { useToast } from '../components/Toast';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const STATUS_OPTIONS = ['all', 'open', 'dispatched', 'in_progress', 'resolved'];
const SEVERITY_OPTIONS = ['all', 'critical', 'high', 'medium', 'low'];

export default function DashboardPage() {
  const { showToast } = useToast();
  const { token, responder, logout } = useAuth();
  const navigate = useNavigate();

  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [view, setView] = useState('split'); // 'split' | 'map' | 'list'
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Audio Context synthesizer for radar alerts
  const playAlertSound = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(587.33, now);
      osc1.frequency.exponentialRampToValueAtTime(880.00, now + 0.15);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(293.66, now);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.35);
      osc2.stop(now + 0.35);
    } catch (e) {
      // Audio autoplay policy
    }
  }, [soundEnabled]);

  const fetchIncidents = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) setLoading(true);
    try {
      const res = await fetch(API_URL + '/api/incidents', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        showToast('Session expired — please authenticate again', 'error');
        logout();
        navigate('/login');
        return;
      }
      if (!res.ok) throw new Error('Request failed');
      const data = await res.json();
      setIncidents(data);
    } catch (err) {
      console.error('Failed to fetch incidents:', err);
      showToast('Could not load incidents — check connection', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast, token, logout, navigate]);

  useEffect(() => { 
    fetchIncidents(); 
  }, [fetchIncidents]);

  // Live WebSocket updates
  useEffect(() => {
    const socket = io(API_URL || window.location.origin, { auth: { token } });

    socket.on('incident:new', (inc) => {
      setIncidents((prev) => [inc, ...prev]);
      playAlertSound();
      showToast(`Emergency Broadcast: ${inc.title}`, 'info', 4000);
    });

    socket.on('incident:updated', (updated) => {
      setIncidents((prev) =>
        prev.map((inc) => (inc._id === updated._id ? { ...inc, ...updated } : inc))
      );
      if (selectedIncident?._id === updated._id) {
        setSelectedIncident((prev) => ({ ...prev, ...updated }));
      }
    });

    socket.on('incident:removed', ({ id }) => {
      setIncidents((prev) => prev.filter((inc) => inc._id !== id));
      if (selectedIncident?._id === id) {
        setSelectedIncident(null);
      }
    });

    return () => socket.disconnect();
  }, [token, playAlertSound, selectedIncident?._id, showToast]);

  const handleStatusChange = async (incident, newStatus) => {
    try {
      const res = await fetch(API_URL + API_URL + `/api/incidents/${incident._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.status === 401) {
        logout();
        navigate('/login');
        return;
      }
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);

      showToast(`Incident status updated to ${newStatus.replace('_', ' ').toUpperCase()}`, 'success', 2500);
    } catch (err) {
      console.error('Status update failed:', err);
      showToast('Could not update incident status', 'error');
    }
  };

  const handleDeleteIncident = async (id) => {
    try {
      const res = await fetch(`/api/incidents/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Delete failed');
      showToast('Incident removed from active registry', 'success');
      setIncidents((prev) => prev.filter((i) => i._id !== id));
    } catch (err) {
      console.error('Failed to delete incident:', err);
      showToast('Failed to delete incident', 'error');
    }
  };

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return incidents.filter((inc) => {
      if (statusFilter !== 'all' && inc.status !== statusFilter) return false;
      if (severityFilter !== 'all' && inc.severity !== severityFilter) return false;
      if (q) {
        const matchesTitle = inc.title?.toLowerCase().includes(q);
        const matchesDesc = inc.description?.toLowerCase().includes(q);
        const matchesAddress = inc.location?.address?.toLowerCase().includes(q);
        const matchesTracking = inc.trackingId?.toLowerCase().includes(q);
        const matchesReporter = inc.reporterName?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesDesc && !matchesAddress && !matchesTracking && !matchesReporter) {
          return false;
        }
      }
      return true;
    });
  }, [incidents, statusFilter, severityFilter, searchQuery]);

  const exportCSV = () => {
    if (filtered.length === 0) {
      showToast('No incidents to export', 'error');
      return;
    }
    const headers = ['Tracking ID', 'Title', 'Severity', 'Status', 'Type', 'Address', 'Latitude', 'Longitude', 'Created At'];
    const rows = filtered.map((i) => [
      `"${i.trackingId || ''}"`,
      `"${(i.title || '').replace(/"/g, '""')}"`,
      i.severity,
      i.status,
      i.type,
      `"${(i.location?.address || '').replace(/"/g, '""')}"`,
      i.location?.coordinates?.[1] || '',
      i.location?.coordinates?.[0] || '',
      `"${new Date(i.createdAt).toISOString()}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `CAD_Incidents_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Incident ledger exported to CSV', 'success');
  };

  const stats = useMemo(() => ({
    total: incidents.length,
    critical: incidents.filter((i) => i.severity === 'critical' && i.status !== 'resolved').length,
    open: incidents.filter((i) => i.status === 'open').length,
    dispatched: incidents.filter((i) => i.status === 'dispatched').length,
    inProgress: incidents.filter((i) => i.status === 'in_progress').length,
    resolved: incidents.filter((i) => i.status === 'resolved').length,
  }), [incidents]);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 64px)' }}>
      {/* ── Sleek Unified Sub-Header ── */}
      <div style={{
        padding: '12px 24px',
        background: '#0c121e',
        borderBottom: '1px solid rgba(255, 255, 255, 0.07)',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
      }}>
        {/* Left: Console Title & Live Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h1 style={{ fontSize: '0.98rem', fontWeight: 600, color: '#f8fafc', margin: 0, letterSpacing: '-0.01em' }}>
              Dispatch Console
            </h1>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: '0.7rem',
              color: '#10b981',
              background: 'rgba(16, 185, 129, 0.08)',
              border: '1px solid rgba(16, 185, 129, 0.2)',
              padding: '2px 8px',
              borderRadius: 999,
              fontWeight: 500,
            }}>
              <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981' }} />
              Live
            </span>
          </div>

          <div style={{ height: 16, width: 1, background: 'rgba(255, 255, 255, 0.1)' }} />

          {/* Unified Metrics Ribbon */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontSize: '0.78rem',
            color: '#94a3b8',
          }}>
            <span><strong style={{ color: '#f8fafc' }}>{stats.total}</strong> total</span>
            <span>·</span>
            <span style={{ color: stats.critical > 0 ? '#f43f5e' : '#94a3b8' }}>
              <strong style={{ color: stats.critical > 0 ? '#f43f5e' : '#f8fafc' }}>{stats.critical}</strong> critical
            </span>
            <span>·</span>
            <span><strong style={{ color: '#f59e0b' }}>{stats.open}</strong> pending</span>
            <span>·</span>
            <span><strong style={{ color: '#0ea5e9' }}>{stats.dispatched}</strong> dispatched</span>
            <span>·</span>
            <span><strong style={{ color: '#10b981' }}>{stats.resolved}</strong> resolved</span>
          </div>
        </div>

        {/* Right: Duty responder + actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {responder && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 10px',
              borderRadius: 6,
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              fontSize: '0.78rem',
              color: '#cbd5e1',
            }}>
              <User size={12} color="#94a3b8" />
              <span>{responder.name}</span>
            </div>
          )}

          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="btn btn-secondary"
            style={{ padding: '6px 9px', height: 30 }}
            title={soundEnabled ? 'Mute radar ping' : 'Enable radar ping'}
          >
            {soundEnabled ? <Volume2 size={13} color="#10b981" /> : <VolumeX size={13} color="#64748b" />}
          </button>

          <button
            onClick={() => fetchIncidents(true)}
            className="btn btn-secondary"
            style={{ padding: '6px 9px', height: 30 }}
            title="Refresh incidents"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          </button>

          <button
            onClick={exportCSV}
            className="btn btn-secondary"
            style={{ padding: '6px 12px', fontSize: '0.78rem', height: 30, gap: 5 }}
            title="Export CSV incident ledger"
          >
            <Download size={13} /> Export CSV
          </button>

          <button
            onClick={() => { logout(); navigate('/'); }}
            className="btn btn-ghost"
            style={{ padding: '6px 8px', height: 30 }}
            title="Sign out"
          >
            <LogOut size={13} />
          </button>
        </div>
      </div>

      {/* ── Compact Filter & View Toolbar ── */}
      <div style={{
        padding: '9px 24px',
        background: '#090d16',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        display: 'flex',
        flexWrap: 'wrap',
        gap: 10,
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        {/* Search & Filters */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '1 1 300px', maxWidth: 620 }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            <input
              className="input"
              placeholder="Search by keyword, tracking code, location…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: 30, paddingRight: 10, paddingTop: 5, paddingBottom: 5, fontSize: '0.8rem', height: 32 }}
            />
          </div>

          <select
            className="input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ width: 'auto', padding: '5px 28px 5px 10px', fontSize: '0.78rem', height: 32 }}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s === 'all' ? 'All Status' : s.replace('_', ' ').toUpperCase()}</option>
            ))}
          </select>

          <select
            className="input"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            style={{ width: 'auto', padding: '5px 28px 5px 10px', fontSize: '0.78rem', height: 32 }}
          >
            {SEVERITY_OPTIONS.map((s) => (
              <option key={s} value={s}>{s === 'all' ? 'All Severity' : s.toUpperCase()}</option>
            ))}
          </select>
        </div>

        {/* Segmented View Switch */}
        <div style={{
          display: 'flex',
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: 6,
          padding: 2,
        }}>
          {[
            { id: 'split', label: 'Split', icon: Columns },
            { id: 'map', label: 'Radar Map', icon: Map },
            { id: 'list', label: 'Queue', icon: List },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setView(id)}
              style={{
                padding: '4px 10px',
                fontSize: '0.75rem',
                fontWeight: 500,
                border: 'none',
                borderRadius: 4,
                cursor: 'pointer',
                background: view === id ? '#1e293b' : 'transparent',
                color: view === id ? '#f8fafc' : '#94a3b8',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                transition: 'all 0.15s ease',
              }}
            >
              <Icon size={12} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Main Workspace ── */}
      <div className={`dashboard-main ${view === 'split' ? 'dashboard-main--split' : 'dashboard-main--single'}`} style={{ flex: 1 }}>
        {/* Tactical Map */}
        {(view === 'split' || view === 'map') && (
          <LiveMap
            incidents={filtered}
            onMarkerClick={(inc) => setSelectedIncident(inc)}
            style={{ borderRadius: 0, height: '100%', minHeight: 480 }}
          />
        )}

        {/* Priority Queue List */}
        {(view === 'split' || view === 'list') && (
          <div style={{ overflowY: 'auto', padding: '16px 20px', maxHeight: 'calc(100vh - 170px)', background: '#090d16' }}>
            {loading ? (
              <IncidentListSkeleton count={4} />
            ) : (
              <IncidentList
                title="Priority Response Queue"
                incidents={filtered}
                onAction={(inc, nextStatus) => handleStatusChange(inc, nextStatus)}
                onSelect={(inc) => setSelectedIncident(inc)}
                onResetFilters={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setSeverityFilter('all');
                }}
              />
            )}
          </div>
        )}
      </div>

      {/* ── Incident Detail Modal ── */}
      {selectedIncident && (
        <IncidentDetailModal
          incident={selectedIncident}
          onClose={() => setSelectedIncident(null)}
          onStatusChange={handleStatusChange}
          onDelete={handleDeleteIncident}
        />
      )}
    </div>
  );
}
