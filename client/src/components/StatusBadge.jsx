export default function StatusBadge({ type, value }) {
  if (type === 'severity') {
    return <span className={`badge badge-${value}`}>{value}</span>;
  }

  const STATUS_CONFIG = {
    open: { label: 'Open', color: '#f43f5e', bg: 'rgba(244, 63, 94, 0.1)', border: 'rgba(244, 63, 94, 0.25)', pulsing: true },
    dispatched: { label: 'Dispatched', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)', border: 'rgba(245, 158, 11, 0.25)', pulsing: false },
    in_progress: { label: 'In Progress', color: '#0ea5e9', bg: 'rgba(14, 165, 233, 0.1)', border: 'rgba(14, 165, 233, 0.25)', pulsing: false },
    resolved: { label: 'Resolved', color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)', border: 'rgba(16, 185, 129, 0.25)', pulsing: false },
  };

  const config = STATUS_CONFIG[value] || {
    label: value,
    color: '#94a3b8',
    bg: 'rgba(148, 163, 184, 0.1)',
    border: 'rgba(148, 163, 184, 0.25)',
    pulsing: false,
  };

  return (
    <span
      className="badge"
      style={{
        background: config.bg,
        border: `1px solid ${config.border}`,
        color: config.color,
      }}
    >
      <span
        className={config.pulsing ? 'status-dot-pulse' : ''}
        style={{
          width: 5,
          height: 5,
          borderRadius: '50%',
          background: config.color,
          boxShadow: `0 0 6px ${config.color}`,
          display: 'inline-block',
        }}
      />
      {config.label}
    </span>
  );
}
