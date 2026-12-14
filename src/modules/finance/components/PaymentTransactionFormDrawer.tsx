import { App, Col, Form, InputNumber, Row } from 'antd'
import dayjs from 'dayjs'
import type { FC } from 'react'
import { useEffect } from 'react'
import { getErrorMessage } from '@/api/client'
import { deferMount } from '@/components/ui/deferMount'
import { FormDrawer } from '@/components/ui/FormDrawer'
import { FormField } from '@/components/ui/FormField'
import type { PaymentTransactionPayload } from '@/types/api/finance'
import type { PaymentTransaction } from '@/types/finance'
import { PAYMENT_METHOD_OPTIONS, PAYMENT_STATUS_OPTIONS } from '../constants'
import {
  useCreatePaymentTransaction,
  useUpdatePaymentTransaction,
} from '../hooks/usePaymentTransactions'

export interface PaymentTransactionFormDrawerProps {
  open: boolean
  transaction?: PaymentTransaction
  onClose: () => void
}

const PaymentTransactionFormDrawerInner: FC<PaymentTransactionFormDrawerProps> = ({
  open,
  transaction,
  onClose,
}) => {
  const { message } = App.useApp()
  const [form] = Form.useForm()
  const isEdit = !!transaction
  const { mutateAsync: create, isPending: creating } = useCreatePaymentTransaction()
  const { mutateAsync: update, isPending: updating } = useUpdatePaymentTransaction()

  useEffect(() => {
    if (!open) return
    form.resetFields()
    form.setFieldsValue(
      transaction
        ? {
            ...transaction,
            transactionDate: transaction.transactionDate
              ? dayjs(transaction.transactionDate)
              : undefined,
          }
        : { transactionDate: dayjs(), paymentStatus: 'completed' },
    )
  }, [open, transaction, form])

  const handleSubmit = async () => {
    let values: Record<string, unknown>
    try {
      values = await form.validateFields()
    } catch {
      return
    }

    const payload: PaymentTransactionPayload = {
      transaction_date: (values.transactionDate as dayjs.Dayjs).format('YYYY-MM-DD'),
      payment_from: values.paymentFrom as string,
      payment_to: values.paymentTo as string,
      amount: Number(values.amount),
      payment_method: values.paymentMethod as PaymentTransactionPayload['payment_method'],
      payment_status: values.paymentStatus as PaymentTransactionPayload['payment_status'],
      // null, not undefined: lets an edit clear a previously saved value.
      reference_no: (values.referenceNo as string | undefined)?.trim() || null,
      notes: (values.notes as string | undefined)?.trim() || null,
    }

    try {
      if (transaction) await update({ id: transaction.id, payload })
      else await create(payload)
      message.success(`Payment transaction ${isEdit ? 'updated' : 'created'}`)
      onClose()
    } catch (error) {
      message.error(getErrorMessage(error))
    }
  }

  return (
    <FormDrawer
      title={isEdit ? 'Edit Payment Transaction' : 'New Payment Transaction'}
      open={open}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitting={creating || updating}
      width={620}
    >
      <Form form={form} layout="vertical">
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <FormField
              label="Transaction Date"
              name="transactionDate"
              fieldType="date"
              rules={[{ required: true, message: 'Transaction date is required' }]}
            />
          </Col>
          <Col xs={24} sm={12}>
            <FormField
              label="Amount"
              name="amount"
              rules={[
                { required: true, message: 'Amount is required' },
                // ERP-BE validates amount with min:0.01.
                { type: 'number', min: 0.01, message: 'Amount must be at least 0.01' },
              ]}
            >
              <InputNumber prefix="₹" min={0} precision={2} style={{ width: '100%' }} />
            </FormField>
          </Col>
          <Col xs={24} sm={12}>
            <FormField
              label="Payment From"
              name="paymentFrom"
              rules={[
                { required: true, whitespace: true, message: 'Payment from is required' },
                { max: 255 },
              ]}
            />
          </Col>
          <Col xs={24} sm={12}>
            <FormField
              label="Payment To"
              name="paymentTo"
              rules={[
                { required: true, whitespace: true, message: 'Payment to is required' },
                { max: 255 },
              ]}
            />
          </Col>
          <Col xs={24} sm={12}>
            <FormField
              label="Payment Method"
              name="paymentMethod"
              fieldType="select"
              placeholder="Select method"
              options={PAYMENT_METHOD_OPTIONS}
              rules={[{ required: true, message: 'Payment method is required' }]}
            />
          </Col>
          <Col xs={24} sm={12}>
            <FormField
              label="Payment Status"
              name="paymentStatus"
              fieldType="select"
              placeholder="Select status"
              options={PAYMENT_STATUS_OPTIONS}
              rules={[{ required: true, message: 'Payment status is required' }]}
            />
          </Col>
          <Col xs={24} sm={12}>
            <FormField
              label="Reference No"
              name="referenceNo"
              placeholder="UTR / cheque no."
              rules={[{ max: 255 }]}
            />
          </Col>
          <Col xs={24}>
            <FormField label="Notes" name="notes" fieldType="textarea" />
          </Col>
        </Row>
      </Form>
    </FormDrawer>
  )
}

export const PaymentTransactionFormDrawer = deferMount(PaymentTransactionFormDrawerInner)
