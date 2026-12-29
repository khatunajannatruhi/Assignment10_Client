import { Badge } from '@/components/ui/badge';
import { REQUEST_STATUS_MAP, PAYMENT_STATUS_MAP } from '@/lib/constants';

export function RequestStatusBadge({ status, className }) {
  const cfg = REQUEST_STATUS_MAP[status] || { label: status || 'Unknown', variant: 'secondary' };
  return (
    <Badge variant={cfg.variant} className={className}>
      {cfg.label}
    </Badge>
  );
}

export function PaymentStatusBadge({ status, className }) {
  const cfg = PAYMENT_STATUS_MAP[status] || { label: status || 'Unpaid', variant: 'secondary' };
  return (
    <Badge variant={cfg.variant} className={className}>
      {cfg.label}
    </Badge>
  );
}
