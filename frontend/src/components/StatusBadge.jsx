import { CheckCircle2, Clock, XCircle, ShieldCheck, Ban } from 'lucide-react';

export default function StatusBadge({ status }) {
  const normalized = String(status || '').toUpperCase();

  if (normalized === 'APPROVED' || normalized === 'ACTIVE' || normalized === 'PLACED') {
    const Icon = normalized === 'ACTIVE' ? ShieldCheck : CheckCircle2;
    return (
      <span className="status-badge status-done">
        <Icon size={13} />
        <span>{normalized}</span>
      </span>
    );
  }

  if (normalized === 'PENDING') {
    return (
      <span className="status-badge status-pending">
        <Clock size={13} />
        <span>{normalized}</span>
      </span>
    );
  }

  if (normalized === 'REJECTED' || normalized === 'CANCELLED') {
    return (
      <span className="status-badge status-rejected">
        <XCircle size={13} />
        <span>{normalized}</span>
      </span>
    );
  }

  return (
    <span className="status-badge status-neutral">
      <Ban size={13} />
      <span>{normalized || 'NONE'}</span>
    </span>
  );
}
