export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        padding: '48px 16px',
      }}
      role="status"
      aria-live="polite"
    >
      <div className="spinner-ring" />
      <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{label}</span>
    </div>
  );
}
