import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons'
import { App, Button, Card, Col, DatePicker, Input, Row, Select } from 'antd'
import type { TableColumnsType } from 'antd'
import type { Dayjs } from 'dayjs'
import type { FC } from 'react'
import { useState } from 'react'
import { getErrorMessage } from '@/api/client'
import { DataTable } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { usePagePermission } from '@/hooks/usePagePermission'
import { useServerPagination } from '@/hooks/useServerPagination'
import type { PaymentMethod, PaymentStatus, PaymentTransaction } from '@/types/finance'
import { formatDateTime } from '@/utils/date'
import { PaymentTransactionFormDrawer } from '../components/PaymentTransactionFormDrawer'
import {
  PAYMENT_METHOD_LABELS,
  PAYMENT_METHOD_OPTIONS,
  PAYMENT_STATUS_BADGE,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_OPTIONS,
} from '../constants'
import {
  useDeletePaymentTransaction,
  usePaymentTransactions,
} from '../hooks/usePaymentTransactions'

const money = (value: number) => `₹${value.toFixed(2)}`

export const PaymentTransactionList: FC = () => {
  const { modal, message } = App.useApp()
  const { canWrite, canModify, canDelete } = usePagePermission()
  const [method, setMethod] = useState<PaymentMethod>()
  const [status, setStatus] = useState<PaymentStatus>()
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(null)
  const [searchInput, setSearchInput] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<PaymentTransaction>()
  const search = useDebouncedValue(searchInput.trim(), 300)
  const fromDate = dateRange?.[0]?.format('YYYY-MM-DD')
  const toDate = dateRange?.[1]?.format('YYYY-MM-DD')
  const { page, pageSize, paginationProps } = useServerPagination(
    20,
    `${method ?? ''}|${status ?? ''}|${fromDate ?? ''}|${toDate ?? ''}|${search}`,
  )

  const { data, meta, isLoading } = usePaymentTransactions({
    search: search || undefined,
    paymentMethod: method,
    paymentStatus: status,
    fromDate,
    toDate,
    page,
    perPage: pageSize,
  })
  const { mutateAsync: deleteTransaction } = useDeletePaymentTransaction()

  const handleDelete = (record: PaymentTransaction) =>
    modal.confirm({
      title: 'Delete this payment transaction?',
      content: `${money(record.amount)} from ${record.paymentFrom} to ${record.paymentTo}.`,
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await deleteTransaction(record.id)
          message.success('Payment transaction deleted')
        } catch (error) {
          message.error(getErrorMessage(error))
        }
      },
    })

  const columns: TableColumnsType<PaymentTransaction> = [
    {
      title: 'Date',
      dataIndex: 'transactionDate',
      key: 'transactionDate',
      width: 120,
      render: formatDateTime,
    },
    { title: 'Payment From', dataIndex: 'paymentFrom', key: 'paymentFrom' },
    { title: 'Payment To', dataIndex: 'paymentTo', key: 'paymentTo' },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      width: 140,
      align: 'right',
      render: money,
    },
    {
      title: 'Method',
      dataIndex: 'paymentMethod',
      key: 'paymentMethod',
      width: 140,
      render: (value: PaymentMethod) => PAYMENT_METHOD_LABELS[value] ?? value,
    },
    {
      title: 'Reference No',
      dataIndex: 'referenceNo',
      key: 'referenceNo',
      width: 160,
      render: (value?: string) => value || '—',
    },
    {
      title: 'Status',
      dataIndex: 'paymentStatus',
      key: 'paymentStatus',
      width: 130,
      render: (value: PaymentStatus) => (
        <StatusBadge status={PAYMENT_STATUS_BADGE[value]} label={PAYMENT_STATUS_LABELS[value]} />
      ),
    },
  ]

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <PageHeader
        title="Payment Transactions"
        subtitle={`${meta?.total ?? data.length} transactions`}
        breadcrumbs={[{ label: 'Finance' }, { label: 'Payment Transactions' }]}
        actions={
          canWrite ? (
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setDrawerOpen(true)}>
              New Transaction
            </Button>
          ) : undefined
        }
      />

      <Card style={{ marginBottom: 16 }}>
        <Row gutter={[12, 12]} align="middle">
          <Col xs={24} sm={12} md={7}>
            <Input.Search
              placeholder="Search by payment from / to or reference no..."
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={12} sm={6} md={4}>
            <Select
              placeholder="Method"
              value={method}
              onChange={setMethod}
              allowClear
              style={{ width: '100%' }}
              options={PAYMENT_METHOD_OPTIONS}
            />
          </Col>
          <Col xs={12} sm={6} md={4}>
            <Select
              placeholder="Status"
              value={status}
              onChange={setStatus}
              allowClear
              style={{ width: '100%' }}
              options={PAYMENT_STATUS_OPTIONS}
            />
          </Col>
          <Col xs={24} sm={12} md={7}>
            <DatePicker.RangePicker
              style={{ width: '100%' }}
              value={dateRange}
              onChange={setDateRange}
              format="DD-MM-YYYY"
            />
          </Col>
        </Row>
      </Card>

      <Card
        style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}
        styles={{
          body: { flex: 1, minHeight: 0, padding: 0, display: 'flex', flexDirection: 'column' },
        }}
      >
        <DataTable<PaymentTransaction>
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={isLoading}
          totalLabel="transactions"
          pagination={paginationProps(meta?.total)}
          fillHeight
          rowActions={record => [
            {
              key: 'edit',
              label: 'Edit',
              icon: <EditOutlined />,
              hidden: !canModify,
              onClick: () => setEditing(record),
            },
            {
              key: 'delete',
              label: 'Delete',
              icon: <DeleteOutlined />,
              danger: true,
              variant: 'danger',
              hidden: !canDelete,
              onClick: () => handleDelete(record),
            },
          ]}
        />
      </Card>

      <PaymentTransactionFormDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <PaymentTransactionFormDrawer
        open={!!editing}
        transaction={editing}
        onClose={() => setEditing(undefined)}
      />
    </div>
  )
}
