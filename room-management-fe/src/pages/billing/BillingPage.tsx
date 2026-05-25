import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Table, Input, Button, Typography, Tag, Space, Grid } from 'antd'
import { SearchOutlined, FileTextOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { bookingService } from '@/services/bookingService'
import { folioService } from '@/services/folioService'
import { Booking, BookingStatus } from '@/types'
import BookingStatusBadge from '@/components/common/BookingStatusBadge'
import { formatDate, formatCurrency } from '@/utils/helpers'
import { App } from 'antd'

const { Title } = Typography
const { useBreakpoint } = Grid

export default function BillingPage() {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const { message } = App.useApp()
  const screens = useBreakpoint()
  const isMobile = !screens.sm

  const { data, isLoading } = useQuery({
    queryKey: ['billing-bookings', search],
    queryFn: () => bookingService.getAll({
      search: search || undefined,
      status: BookingStatus.CHECKED_OUT,
      size: 50,
    }),
  })

  const handleDownloadReceipt = async (booking: Booking) => {
    try {
      const folio = await folioService.getByBookingId(booking.id)
      const blob = await folioService.generateReceipt(folio.id)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `receipt-${booking.bookingCode}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      message.error('ไม่สามารถดาวน์โหลดใบเสร็จได้')
    }
  }

  const columns = [
    {
      title: t('bookings.bookingCode'),
      dataIndex: 'bookingCode',
      render: (v: string) => <span className="font-mono font-semibold text-primary-600">{v}</span>,
    },
    {
      title: t('bookings.customerName'),
      dataIndex: 'customerName',
      render: (v: string, r: Booking) => (
        <div>
          <div className="font-medium">{v}</div>
          <div className="text-xs text-gray-400">{r.customerPhone}</div>
        </div>
      ),
    },
    {
      title: 'ห้อง',
      dataIndex: ['room', 'roomNumber'],
      responsive: ['sm' as const],
      render: (v: string) => <Tag>{v}</Tag>,
    },
    {
      title: t('bookings.checkInDate'),
      dataIndex: 'checkInDate',
      responsive: ['md' as const],
      render: (v: string) => formatDate(v),
    },
    {
      title: t('bookings.checkOutDate'),
      dataIndex: 'checkOutDate',
      responsive: ['md' as const],
      render: (v: string) => formatDate(v),
    },
    {
      title: t('bookings.totalAmount'),
      dataIndex: 'totalAmount',
      render: (v: number) => <span className="font-semibold">฿{formatCurrency(v)}</span>,
    },
    {
      title: t('common.status'),
      dataIndex: 'status',
      responsive: ['sm' as const],
      render: (v: BookingStatus) => <BookingStatusBadge status={v} />,
    },
    {
      title: t('common.actions'),
      render: (_: any, record: Booking) => (
        <Button
          size="small"
          icon={<FileTextOutlined />}
          onClick={() => handleDownloadReceipt(record)}
        >
          {!isMobile && t('billing.issueReceipt')}
        </Button>
      ),
    },
  ]

  return (
    <div className="pb-6">
      <div className="page-header">
        <Title level={4} style={{ margin: 0 }}>{t('billing.title')}</Title>
      </div>

      <div className="section-card mb-4">
        <Input
          prefix={<SearchOutlined />}
          placeholder={t('common.search')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: isMobile ? '100%' : 260 }}
          allowClear
        />
      </div>

      <div className="section-card">
        <Table
          rowKey="id"
          columns={columns}
          dataSource={data?.content ?? []}
          loading={isLoading}
          size={isMobile ? 'small' : 'middle'}
          pagination={{
            pageSize: 20,
            showTotal: isMobile ? undefined : (t) => `ทั้งหมด ${t} รายการ`,
            simple: isMobile,
          }}
          scroll={{ x: 400 }}
        />
      </div>
    </div>
  )
}
