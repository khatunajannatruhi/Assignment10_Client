export const TIME_SLOTS = [
  '08:00 AM - 10:00 AM',
  '10:00 AM - 12:00 PM',
  '01:00 PM - 03:00 PM',
  '03:00 PM - 05:00 PM',
];

export const REQUEST_STATUS_MAP = {
  REQUESTED: { label: 'Requested', variant: 'warning' },
  APPROVED: { label: 'Approved', variant: 'info' },
  REJECTED: { label: 'Rejected', variant: 'destructive' },
  SCHEDULED: { label: 'Scheduled', variant: 'info' },
  COLLECTED: { label: 'Collected', variant: 'secondary' },
  AWAITING_PAYMENT: { label: 'Awaiting Payment', variant: 'warning' },
  PAID: { label: 'Paid', variant: 'success' },
  COMPLETED: { label: 'Completed', variant: 'success' },
  CANCELLED: { label: 'Cancelled', variant: 'secondary' },
};

export const PAYMENT_STATUS_MAP = {
  UNPAID: { label: 'Unpaid', variant: 'secondary' },
  PENDING: { label: 'Pending', variant: 'warning' },
  PAID: { label: 'Paid', variant: 'success' },
  FAILED: { label: 'Failed', variant: 'destructive' },
  CANCELLED: { label: 'Cancelled', variant: 'secondary' },
};

export const WORKFLOW_TIMELINE = [
  'REQUESTED',
  'APPROVED',
  'SCHEDULED',
  'COLLECTED',
  'AWAITING_PAYMENT',
  'PAID',
  'COMPLETED',
];

export const FALLBACK_CATEGORY_IMAGE =
  'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=900';
