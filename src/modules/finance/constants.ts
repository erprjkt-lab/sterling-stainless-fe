import type { StatusBadgeStatus } from '@/components/ui/StatusBadge'
import type { PaymentMethod, PaymentStatus } from '@/types/finance'

// Keys mirror PaymentTransaction::PAYMENT_METHODS / PAYMENT_STATUSES on ERP-BE.
export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'Cash',
  upi: 'UPI',
  cheque: 'Cheque',
  bank_transfer: 'Bank Transfer',
  card: 'Card',
  other: 'Other',
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: 'Pending',
  completed: 'Completed',
  failed: 'Failed',
  cancelled: 'Cancelled',
}

export const PAYMENT_STATUS_BADGE: Record<PaymentStatus, StatusBadgeStatus> = {
  pending: 'pending',
  completed: 'completed',
  failed: 'rejected',
  cancelled: 'cancelled',
}

const toOptions = <K extends string>(labels: Record<K, string>) =>
  (Object.keys(labels) as K[]).map(value => ({ value, label: labels[value] }))

export const PAYMENT_METHOD_OPTIONS = toOptions(PAYMENT_METHOD_LABELS)
export const PAYMENT_STATUS_OPTIONS = toOptions(PAYMENT_STATUS_LABELS)
