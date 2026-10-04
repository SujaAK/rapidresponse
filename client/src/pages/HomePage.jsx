import { Link } from 'react-router-dom';
import { 
  Shield, ArrowRight, Mic, MapPin, Zap, Radio, 
  Clock, CheckCircle2, ChevronRight, AlertTriangle, Users
} from 'lucide-react';

export default function HomePage() {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
      {/* Background Ambient Glows */}
      <div className="ambient-glow-rose" style={{ top: -150, left: '50%', transform: 'translateX(-50%)' }} />
      <div className="ambient-glow-blue" style={{ top: 400, right: -150 }} />

      {/* ── Hero Section ── */}
      <section style={{
        maxWidth: 1100,
        margin: '0 auto',
        padding: '72px 24px 60px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        position: 'relative',
        zIndex: 1,
      }}>
        {/* Eyebrow Badge */}
        <div className="sleek-pill" style={{ marginBottom: 24 }}>
          <span style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: '#f43f5e',
            boxShadow: '0 0 8px #f43f5e',
            display: 'inline-block',
          }} />
          <span style={{ color: '#e2e8f0', fontSize: '0.82rem' }}>
            Next-Generation Crisis Coordination
          </span>
        </div>

        {/* Hero Headline */}
        <h1 style={{
          fontSize: 'clamp(2.4rem, 5.5vw, 4rem)',
          fontWeight: 800,
          lineHeight: 1.12,
          letterSpacing: '-0.035em',
          color: '#f8fafc',
          maxWidth: 820,
          margin: '0 auto 20px',
        }}>
          Rapid emergency response when every second matters.
        </h1>

        {/* Subtitle */}
        <p style={{
          fontSize: '1.15rem',
          color: '#94a3b8',
          maxWidth: 640,
          lineHeight: 1.6,
          margin: '0 auto 36px',
        }}>
          Connecting citizens in distress with emergency teams in real time.
          File voice or GPS reports in seconds, track rescue units live, and deploy help without delay.
        </p>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link
            to="/report"
            className="btn btn-primary"
            style={{
              padding: '13px 30px',
              fontSize: '0.98rem',
              fontWeight: 600,
              gap: 10,
              boxShadow: '0 4px 20px rgba(225, 29, 72, 0.35)',
            }}
          >
            Report an Emergency <ArrowRight size={16} />
          </Link>

          <Link
            to="/track"
            className="btn btn-secondary"
            style={{
              padding: '13px 26px',
              fontSize: '0.98rem',
              fontWeight: 500,
            }}
          >
            Track Existing Report
          </Link>
        </div>

        {/* ── Interactive Live Preview Mock ── */}
        <div style={{
          marginTop: 64,
          width: '100%',
          maxWidth: 920,
          background: 'rgba(15, 23, 42, 0.75)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: 16,
          padding: 24,
          boxShadow: '0 24px 60px -12px rgba(0, 0, 0, 0.7)',
          textAlign: 'left',
        }}>
          {/* Header pill bar */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 20,
            paddingBottom: 16,
            borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
            flexWrap: 'wrap',
            gap: 12,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 28,
                height: 28,
                borderRadius: 6,
                background: 'rgba(244, 63, 94, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#f43f5e',
              }}>
                <Radio size={15} />
              </div>
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f8fafc' }}>
                  Live Incident Stream
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  Real-time telemetry and dispatch feed
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 16, fontSize: '0.8rem', color: '#94a3b8' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981' }} />
                Instant Intake
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#0ea5e9' }} />
                Geo-Indexed
              </span>
            </div>
          </div>

          {/* Cards Showcase */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
            <div className="interactive-card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span className="mono-tag" style={{ color: '#38bdf8' }}>INC-94821</span>
                <span className="badge badge-critical">Critical</span>
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#f8fafc', marginBottom: 4 }}>
                Structural Fire on 5th Avenue
              </div>
              <div style={{ fontSize: '0.78rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={12} color="#f43f5e" /> Downtown Metro Sector · Unit En Route
              </div>
            </div>

            <div className="interactive-card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span className="mono-tag" style={{ color: '#38bdf8' }}>INC-81042</span>
                <span className="badge badge-high">High</span>
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#f8fafc', marginBottom: 4 }}>
                River Flash Inundation at Bridge 4
              </div>
              <div style={{ fontSize: '0.78rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={12} color="#f43f5e" /> Riverbank District · Water Rescue Dispatched
              </div>
            </div>

            <div className="interactive-card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span className="mono-tag" style={{ color: '#38bdf8' }}>INC-73019</span>
                <span className="badge badge-low">Resolved</span>
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#f8fafc', marginBottom: 4 }}>
                Hospital Power Grid Restored
              </div>
              <div style={{ fontSize: '0.78rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={12} color="#10b981" /> Sector 2 Medical Center · Stabilized
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Feature Pillars (3 Key Capabilities) ── */}
      <section style={{
        maxWidth: 1100,
        margin: '0 auto',
        padding: '60px 24px 80px',
        width: '100%',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 50 }}>
          <h2 style={{ fontSize: '1.9rem', fontWeight: 700, color: '#f8fafc', margin: '0 0 10px 0', letterSpacing: '-0.02em' }}>
            Built for High-Stakes Disaster Response
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '1rem', maxWidth: 560, margin: '0 auto' }}>
            Engineered from first principles to provide fast, reliable emergency triage when standard infrastructure is overwhelmed.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 20,
        }}>
          {/* Pillar 1 */}
          <div className="interactive-card" style={{ padding: '32px 26px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{
              width: 44,
              height: 44,
              borderRadius: 10,
              background: 'rgba(244, 63, 94, 0.12)',
              border: '1px solid rgba(244, 63, 94, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#f43f5e',
            }}>
              <Mic size={22} />
            </div>

            <h3 style={{ fontSize: '1.15rem', fontWeight: 600, color: '#f8fafc', margin: 0 }}>
              Hands-Free Voice Dispatch
            </h3>

            <p style={{ fontSize: '0.9rem', color: '#94a3b8', lineHeight: 1.6, margin: 0 }}>
              Speak your emergency naturally. Native speech-to-text turns frantic citizen reports into structured incident briefs in under 15 seconds.
            </p>
          </div>

          {/* Pillar 2 */}
          <div className="interactive-card" style={{ padding: '32px 26px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{
              width: 44,
              height: 44,
              borderRadius: 10,
              background: 'rgba(56, 189, 248, 0.12)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#38bdf8',
            }}>
              <MapPin size={22} />
            </div>

            <h3 style={{ fontSize: '1.15rem', fontWeight: 600, color: '#f8fafc', margin: 0 }}>
              Live Geospatial Radar
            </h3>

            <p style={{ fontSize: '0.9rem', color: '#94a3b8', lineHeight: 1.6, margin: 0 }}>
              Real-time interactive tactical maps overlay hazard perimeters, proximity zones, and direct nearest-responder routing.
            </p>
          </div>

          {/* Pillar 3 */}
          <div className="interactive-card" style={{ padding: '32px 26px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{
              width: 44,
              height: 44,
              borderRadius: 10,
              background: 'rgba(245, 158, 11, 0.12)',
              border: '1px solid rgba(245, 158, 11, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#f59e0b',
            }}>
              <Zap size={22} />
            </div>

            <h3 style={{ fontSize: '1.15rem', fontWeight: 600, color: '#f8fafc', margin: 0 }}>
              Starvation-Proof Priority Queue
            </h3>

            <p style={{ fontSize: '0.9rem', color: '#94a3b8', lineHeight: 1.6, margin: 0 }}>
              Severe emergencies immediately take precedence, while smart aging algorithms ensure non-critical reports never get lost or starved.
            </p>
          </div>
        </div>
      </section>

      {/* ── Responder Console Call to Action ── */}
      <section style={{
        maxWidth: 1100,
        margin: '0 auto 80px',
        padding: '0 24px',
        width: '100%',
      }}>
        <div style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #172554 100%)',
          border: '1px solid rgba(59, 130, 246, 0.25)',
          borderRadius: 16,
          padding: '40px 36px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 24,
          boxShadow: '0 16px 40px rgba(0, 0, 0, 0.5)',
        }}>
          <div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#f8fafc', marginBottom: 6 }}>
              Are you an authorized emergency responder?
            </h3>
            <p style={{ color: '#93c5fd', fontSize: '0.95rem', margin: 0, maxWidth: 540 }}>
              Sign in to the Responder Command Console to view active sector queues, acknowledge dispatches, and coordinate rescue units.
            </p>
          </div>

          <Link
            to="/dashboard"
            className="btn btn-accent"
            style={{ padding: '12px 24px', fontSize: '0.92rem', gap: 8, whiteSpace: 'nowrap' }}
          >
            Open Responder Console <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{
        borderTop: '1px solid rgba(255, 255, 255, 0.06)',
        padding: '28px 24px',
        textAlign: 'center',
        color: '#64748b',
        fontSize: '0.8rem',
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <Shield size={14} color="#f43f5e" />
          <span style={{ fontWeight: 600, color: '#94a3b8' }}>RapidResponse Disaster Network</span>
        </div>
        <p style={{ margin: 0 }}>
          High-availability emergency coordination platform for community safety and rapid rescue dispatch.
        </p>
      </footer>
    </div>
  );
}
