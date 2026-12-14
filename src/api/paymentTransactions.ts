import { apiRequest } from '@/api/client'
import { dateRangeQuery, type DateRangeParams } from '@/api/dateRange'
import type { ApiEnvelope, PaginatedEnvelope } from '@/types/api'
import type {
  ApiPaymentMethod,
  ApiPaymentStatus,
  ApiPaymentTransaction,
  PaymentTransactionPayload,
} from '@/types/api/finance'

/** Mirrors PaymentTransactionService::list()'s filters. */
export interface PaymentTransactionListParams extends DateRangeParams {
  /** Matches payment from / to and reference no. */
  search?: string
  paymentMethod?: ApiPaymentMethod
  paymentStatus?: ApiPaymentStatus
  page?: number
  perPage?: number
}

export function listPaymentTransactions(
  params: PaymentTransactionListParams = {},
): Promise<PaginatedEnvelope<ApiPaymentTransaction>> {
  return apiRequest('/api/v1/payment-transactions', {
    query: {
      page: params.page ?? 1,
      per_page: params.perPage ?? 20,
      ...(params.search ? { search: params.search } : {}),
      ...(params.paymentMethod ? { payment_method: params.paymentMethod } : {}),
      ...(params.paymentStatus ? { payment_status: params.paymentStatus } : {}),
      ...dateRangeQuery(params),
    },
  })
}

export function createPaymentTransaction(
  payload: PaymentTransactionPayload,
): Promise<ApiEnvelope<ApiPaymentTransaction>> {
  return apiRequest('/api/v1/payment-transactions', { method: 'POST', body: payload })
}

export function updatePaymentTransaction(
  id: number,
  payload: Partial<PaymentTransactionPayload>,
): Promise<ApiEnvelope<ApiPaymentTransaction>> {
  return apiRequest(`/api/v1/payment-transactions/${id}`, { method: 'PUT', body: payload })
}

export function deletePaymentTransaction(id: number): Promise<void> {
  return apiRequest(`/api/v1/payment-transactions/${id}`, { method: 'DELETE' })
}
