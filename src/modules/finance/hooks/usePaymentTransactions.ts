import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createPaymentTransaction,
  deletePaymentTransaction,
  listPaymentTransactions,
  updatePaymentTransaction,
  type PaymentTransactionListParams,
} from '@/api/paymentTransactions'
import type { ApiPaymentTransaction, PaymentTransactionPayload } from '@/types/api/finance'
import type { PaymentTransaction } from '@/types/finance'

const QUERY_KEY = 'payment-transactions'

export function toPaymentTransaction(api: ApiPaymentTransaction): PaymentTransaction {
  return {
    id: String(api.id),
    transactionDate: api.transaction_date ?? '',
    paymentFrom: api.payment_from,
    paymentTo: api.payment_to,
    amount: Number(api.amount),
    paymentMethod: api.payment_method,
    paymentStatus: api.payment_status,
    referenceNo: api.reference_no ?? undefined,
    notes: api.notes ?? undefined,
    createdAt: api.created_at ?? '',
  }
}

export function usePaymentTransactions(params: PaymentTransactionListParams = {}) {
  const query = useQuery({
    queryKey: [QUERY_KEY, params],
    queryFn: () => listPaymentTransactions(params),
    placeholderData: keepPreviousData,
  })
  return {
    data: (query.data?.data ?? []).map(toPaymentTransaction),
    meta: query.data?.meta,
    isLoading: query.isLoading,
  }
}

function useInvalidate() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
}

export function useCreatePaymentTransaction() {
  const onSuccess = useInvalidate()
  return useMutation({
    mutationFn: (payload: PaymentTransactionPayload) => createPaymentTransaction(payload),
    onSuccess,
  })
}

export function useUpdatePaymentTransaction() {
  const onSuccess = useInvalidate()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<PaymentTransactionPayload> }) =>
      updatePaymentTransaction(Number(id), payload),
    onSuccess,
  })
}

export function useDeletePaymentTransaction() {
  const onSuccess = useInvalidate()
  return useMutation({
    mutationFn: (id: string) => deletePaymentTransaction(Number(id)),
    onSuccess,
  })
}
