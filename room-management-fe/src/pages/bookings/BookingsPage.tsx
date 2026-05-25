import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Button, Table, Space, Select, Input, Typography, App, Tag, Popconfirm, DatePicker,
  Modal, Form, InputNumber, Radio, Grid,
} from 'antd'
import { PlusOutlined, SearchOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import dayjs from 'dayjs'
import { bookingService } from '@/services/bookingService'
import { roomService } from '@/services/roomService'
import { Booking, BookingStatus, RoomType, BookingFormData } from '@/types'
import BookingStatusBadge from '@/components/common/BookingStatusBadge'
import { formatDate, formatCurrency, calcNights } from '@/utils/helpers'

const { Title } = Typography
const { RangePicker } = DatePicker
const { useBreakpoint } = Grid

export default function BookingsPage() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { message } = App.useApp()
  const screens = useBreakpoint()
  const isMobile = !screens.sm

  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<BookingStatus | undefined>()
  const [page, setPage] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)
  const [editBooking, setEditBooking] = useState<Booking | undefined>()
  const [form] = Form.useForm()

  const dateRange = Form.useWatch('dateRange', form)
  const checkIn  = dateRange?.[0] ? dayjs(dateRange[0]).format('YYYY-MM-DD') : undefined
  const checkOut = dateRange?.[1] ? dayjs(dateRange[1]).format('YYYY-MM-DD') : undefined

  const { data, isLoading } = useQuery({
    queryKey: ['bookings', filterStatus, search, page],
    queryFn: () => bookingService.getAll({
      status: filterStatus,
      search: search || undefined,
      page,
      size: 20,
    }),
  })

  const { data: availableRooms = [] } = useQuery({
    queryKey: ['available-rooms', checkIn, checkOut],
    queryFn: () => roomService.getAvailable(checkIn!, checkOut!),
    enabled: !!(checkIn && checkOut),
  })

  const createMutation = useMutation({
    mutationFn: bookingService.create,
    onSuccess: () => {
      message.success('จองห้องสำเร็จ')
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      setModalOpen(false)
      form.resetFields()
    },
    onError: () => message.error('เกิดข้อผิดพลาด'),
  })

  const cancelMutation = useMutation({
    mutationFn: (id: number) => bookingService.updateStatus(id, BookingStatus.CANCELLED),
    onSuccess: () => {
      message.success('ยกเลิกการจองสำเร็จ')
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
    },
  })

  const handleSubmit = (values: any) => {
    const data: BookingFormData = {
      ...values,
      checkInDate: dayjs(values.dateRange[0]).format('YYYY-MM-DD'),
      checkOutDate: dayjs(values.dateRange[1]).format('YYYY-MM-DD'),
    }
    delete (data as any).dateRange
    createMutation.mutate(data)
  }

  const columns = [
    {
      title: t('bookings.bookingCode'),
      dataIndex: 'bookingCode',
      key: 'bookingCode',
      render: (v: string) => <span className="font-mono font-semibold text-primary-600">{v}</span>,
    },
    {
      title: t('bookings.customerName'),
      dataIndex: 'customerName',
      key: 'customerName',
      render: (v: string, r: Booking) => (
        <div>
          <div className="font-medium">{v}</div>
          <div className="text-xs text-gray-400">{r.customerPhone}</div>
        </div>
      ),
    },
    {
      title: t('rooms.roomNumber'),
      dataIndex: ['room', 'roomNumber'],
      key: 'room',
      responsive: ['sm' as const],
      render: (v: string) => v ? <Tag>{v}</Tag> : '-',
    },
    {
      title: t('bookings.checkInDate'),
      dataIndex: 'checkInDate',
      key: 'checkInDate',
      responsive: ['md' as const],
      render: (v: string) => formatDate(v),
    },
    {
      title: t('bookings.checkOutDate'),
      dataIndex: 'checkOutDate',
      key: 'checkOutDate',
      responsive: ['md' as const],
      render: (v: string, r: Booking) => (
        <div>
          <div>{formatDate(v)}</div>
          <div className="text-xs text-gray-400">
            {calcNights(r.checkInDate, r.checkOutDate)} {t('bookings.nights')}
          </div>
        </div>
      ),
    },
    {
      title: t('bookings.totalAmount'),
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      responsive: ['sm' as const],
      render: (v: number) => `฿${formatCurrency(v)}`,
    },
    {
      title: t('common.status'),
      dataIndex: 'status',
      key: 'status',
      render: (v: BookingStatus) => <BookingStatusBadge status={v} />,
    },
    {
      title: t('common.actions'),
      key: 'actions',
      render: (_: any, record: Booking) => (
        <Space>
          {[BookingStatus.PENDING, BookingStatus.CONFIRMED].includes(record.status) && (
            <Popconfirm
              title={t('bookings.cancelConfirm')}
              onConfirm={() => cancelMutation.mutate(record.id)}
              okType="danger"
            >
              <Button size="small" danger>ยกเลิก</Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ]

  return (
    <div className="pb-6">
      <div className="page-header">
        <Title level={4} style={{ margin: 0 }}>{t('bookings.title')}</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
          {t('bookings.addBooking')}
        </Button>
      </div>

      {/* Filters */}
      <div className="section-card mb-4">
        <Space wrap>
          <Input
            prefix={<SearchOutlined />}
            placeholder={t('common.search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: isMobile ? 180 : 220 }}
            allowClear
          />
          <Select
            allowClear
            placeholder={t('common.status')}
            style={{ width: isMobile ? 140 : 160 }}
            value={filterStatus}
            onChange={setFilterStatus}
            options={Object.values(BookingStatus).map((s) => ({
              value: s,
              label: t(`bookings.statuses.${s}`),
            }))}
          />
        </Space>
      </div>

      {/* Table */}
      <div className="section-card">
        <Table
          rowKey="id"
          columns={columns}
          dataSource={data?.content ?? []}
          loading={isLoading}
          size={isMobile ? 'small' : 'middle'}
          pagination={{
            total: data?.totalElements,
            pageSize: 20,
            current: page + 1,
            onChange: (p) => setPage(p - 1),
            showTotal: isMobile ? undefined : (total) => `ทั้งหมด ${total} รายการ`,
            simple: isMobile,
          }}
          scroll={{ x: 400 }}
        />
      </div>

      {/* Create Booking Modal */}
      <Modal
        title={t('bookings.addBooking')}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); form.resetFields() }}
        onOk={() => form.submit()}
        confirmLoading={createMutation.isPending}
        width={isMobile ? 'calc(100vw - 32px)' : 640}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ guestCount: 1 }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
            <Form.Item
              name="customerName"
              label={t('bookings.customerName')}
              rules={[{ required: true, message: t('validation.required') }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="customerPhone"
              label={t('bookings.customerPhone')}
              rules={[{ required: true, message: t('validation.required') }]}
            >
              <Input />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
            <Form.Item name="customerEmail" label={t('bookings.customerEmail')}>
              <Input />
            </Form.Item>
            <Form.Item name="idCardNumber" label={t('bookings.idCardNumber')}>
              <Input />
            </Form.Item>
          </div>

          <Form.Item
            name="dateRange"
            label={`${t('bookings.checkInDate')} - ${t('bookings.checkOutDate')}`}
            rules={[{ required: true, message: t('validation.required') }]}
          >
            <RangePicker
              style={{ width: '100%' }}
              disabledDate={(d) => d.isBefore(dayjs(), 'day')}
              format="DD/MM/YYYY"
            />
          </Form.Item>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
            <Form.Item
              name="guestCount"
              label={t('bookings.guestCount')}
              rules={[{ required: true }]}
            >
              <InputNumber min={1} max={10} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item name="roomId" label={t('bookings.room')}>
              <Select
                placeholder={t('bookings.selectRoom')}
                disabled={!checkIn || !checkOut}
                options={availableRooms.map((r) => ({
                  value: r.id,
                  label: `${r.roomNumber} - ${t(`rooms.types.${r.roomType}`)} ฿${formatCurrency(r.pricePerNight)}`,
                }))}
              />
            </Form.Item>
          </div>

          <Form.Item name="notes" label={t('bookings.notes')}>
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
