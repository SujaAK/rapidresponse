/**
 * Loading placeholder for the incident list. DashboardPage already tracked
 * a `loading` state but never rendered anything different while waiting on
 * the first fetch — the list just stayed empty. This fills that gap so the
 * real-time/live aspect of the dashboard feels intentional, not broken.
 */
export default function IncidentCardSkeleton() {
  return (
    <div className="glass-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <div className="skeleton" style={{ width: 36, height: 36, borderRadius: '50%' }} />
        <div style={{ flex: 1 }}>
          <div className="skeleton" style={{ width: '60%', height: 14, marginBottom: 6 }} />
          <div className="skeleton" style={{ width: '35%', height: 11 }} />
        </div>
      </div>
      <div className="skeleton" style={{ width: '90%', height: 11 }} />
      <div className="skeleton" style={{ width: '70%', height: 11 }} />
    </div>
  );
}

export function IncidentListSkeleton({ count = 4 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {Array.from({ length: count }).map((_, i) => (
        <IncidentCardSkeleton key={i} />
      ))}
    </div>
  );
}
