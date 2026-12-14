import type { ApiPaymentMethod, ApiPaymentStatus } from '@/types/api/finance'

export type PaymentMethod = ApiPaymentMethod
export type PaymentStatus = ApiPaymentStatus

export interface PaymentTransaction {
  id: string
  transactionDate: string
  paymentFrom: string
  paymentTo: string
  amount: number
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  referenceNo?: string
  notes?: string
  createdAt: string
}
