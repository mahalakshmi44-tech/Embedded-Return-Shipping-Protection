import { Loader2, AlertCircle, PackageOpen } from 'lucide-react';

export function LoadingState({ message = 'Loading...' }) {
  return (
    <div className="card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
      <Loader2 size={28} style={{ animation: 'spin 1s linear infinite' }} />
      <p style={{ margin: '0.75rem 0 0' }}>{message}</p>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="alert alert-error" role="alert" style={{ justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        <AlertCircle size={18} />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="card" style={{ padding: '2.75rem 1.5rem', textAlign: 'center' }}>
      <PackageOpen size={40} color="var(--text-muted)" />
      <h2 style={{ margin: '0.85rem 0 0.4rem', fontSize: '1.2rem' }}>{title}</h2>
      <p style={{ margin: '0 0 1.25rem', color: 'var(--text-muted)' }}>{description}</p>
      {action}
    </div>
  );
}
