// Mirrors sterling-stainless-be PaymentTransactionResource / PaymentTransaction model.

export type ApiPaymentMethod = 'cash' | 'upi' | 'cheque' | 'bank_transfer' | 'card' | 'other'

export type ApiPaymentStatus = 'pending' | 'completed' | 'failed' | 'cancelled'

export interface ApiPaymentTransaction {
  id: number
  transaction_date: string | null
  /** Free text on ERP-BE — not a party FK. */
  payment_from: string
  payment_to: string
  amount: number
  payment_method: ApiPaymentMethod
  payment_status: ApiPaymentStatus
  reference_no: string | null
  notes: string | null
  created_at: string | null
  updated_at: string | null
  created_by: number | null
  updated_by: number | null
}

export interface PaymentTransactionPayload {
  transaction_date: string
  payment_from: string
  payment_to: string
  amount: number
  payment_method: ApiPaymentMethod
  payment_status: ApiPaymentStatus
  reference_no?: string | null
  notes?: string | null
}
