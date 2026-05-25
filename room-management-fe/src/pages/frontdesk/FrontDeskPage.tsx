import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Tabs, Table, Button, Space, Tag, Typography, App, Input, Modal,
  Form, Select, InputNumber, Divider, DatePicker, Grid,
} from 'antd'
import {
  LoginOutlined, LogoutOutlined, PlusOutlined, FileTextOutlined, UserAddOutlined,
} from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import dayjs from 'dayjs'
import { bookingService } from '@/services/bookingService'
import { folioService } from '@/services/folioService'
import { roomService } from '@/services/roomService'
import { Booking, BookingStatus, FolioItemType, PaymentMethod, Folio } from '@/types'
import { formatDate, formatCurrency, calcBillSummary } from '@/utils/helpers'

const { Title } = Typography
const { TabPane } = Tabs
const { useBreakpoint } = Grid

export default function FrontDeskPage() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { message } = App.useApp()
  const screens = useBreakpoint()
  const isMobile = !screens.sm

  const [activeTab, setActiveTab] = useState('arrivals')
  const [folioModalOpen, setFolioModalOpen] = useState(false)
  const [checkInModalOpen, setCheckInModalOpen] = useState(false)
  const [walkInModalOpen, setWalkInModalOpen] = useState(false)
  const [chargeModalOpen, setChargeModalOpen] = useState(false)
  const [paymentModalOpen, setPaymentModalOpen] = useState(false)
  // new: check-in payment & check-out flow
  const [checkInPaymentOpen, setCheckInPaymentOpen] = useState(false)
  const [checkOutFlowOpen, setCheckOutFlowOpen] = useState(false)

  const [selectedBooking, setSelectedBooking] = useState<Booking | undefined>()
  const [folio, setFolio] = useState<Folio | undefined>()
  const [chargeForm] = Form.useForm()
  const [paymentForm] = Form.useForm()
  const [checkInForm] = Form.useForm()
  const [walkInForm] = Form.useForm()
  const [checkInPaymentForm] = Form.useForm()
  const [coChargeForm] = Form.useForm()
  const [coPaymentForm] = Form.useForm()

  const today = dayjs().format('YYYY-MM-DD')

  const { data: arrivals = [], isLoading: arrivalsLoading } = useQuery({
    queryKey: ['today-arrivals'],
    queryFn: bookingService.getTodayCheckIns,
    refetchInterval: 30000,
  })

  const { data: departures = [], isLoading: departuresLoading } = useQuery({
    queryKey: ['today-departures'],
    queryFn: bookingService.getTodayCheckOuts,
    refetchInterval: 30000,
  })

  const { data: inHouse = [], isLoading: inHouseLoading } = useQuery({
    queryKey: ['in-house'],
    queryFn: () => bookingService.getAll({ status: BookingStatus.CHECKED_IN, size: 100 }).then((r) => r.content),
    refetchInterval: 30000,
  })

  const { data: availableRooms = [] } = useQuery({
    queryKey: ['available-rooms-now'],
    queryFn: () => roomService.getAvailable(today, today),
  })

  const { data: vacantRooms = [] } = useQuery({
    queryKey: ['vacant-rooms'],
    queryFn: () => roomService.getAll({ isActive: true }),
    select: (rooms) => rooms.filter((r) => r.status === 'VACANT' || r.status === 'CLEAN'),
  })

  // Returns folio data so callers can use it immediately before state update
  const loadFolio = async (bookingId: number): Promise<Folio | undefined> => {
    try {
      const data = await folioService.getByBookingId(bookingId)
      setFolio(data)
      return data
    } catch {
      message.error('ไม่พบข้อมูล Folio')
      return undefined
    }
  }

  const openCheckInPayment = (f: Folio) => {
    const subtotal = f.items.reduce((s, i) => s + i.amount, 0)
    const { total } = calcBillSummary(subtotal)
    checkInPaymentForm.setFieldsValue({ amount: Math.ceil(total), paymentMethod: PaymentMethod.CASH })
    setCheckInPaymentOpen(true)
  }

  const walkInMutation = useMutation({
    mutationFn: bookingService.walkIn,
    onSuccess: async (booking) => {
      message.success(`Walk-in สำเร็จ — ${booking.bookingCode}`)
      queryClient.invalidateQueries({ queryKey: ['in-house'] })
      queryClient.invalidateQueries({ queryKey: ['vacant-rooms'] })
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      setWalkInModalOpen(false)
      walkInForm.resetFields()
      setSelectedBooking(booking)
      const f = await loadFolio(booking.id)
      if (f) openCheckInPayment(f)
    },
    onError: () => message.error('เกิดข้อผิดพลาด ไม่สามารถ walk-in ได้'),
  })

  const checkInMutation = useMutation({
    mutationFn: ({ id, roomId }: { id: number; roomId: number }) =>
      bookingService.checkIn(id, roomId),
    onSuccess: async (booking) => {
      message.success('เช็คอินสำเร็จ')
      queryClient.invalidateQueries({ queryKey: ['today-arrivals'] })
      queryClient.invalidateQueries({ queryKey: ['in-house'] })
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      setCheckInModalOpen(false)
      checkInForm.resetFields()
      setSelectedBooking(booking)
      const f = await loadFolio(booking.id)
      if (f) openCheckInPayment(f)
    },
    onError: () => message.error('เกิดข้อผิดพลาด'),
  })

  const checkOutMutation = useMutation({
    mutationFn: bookingService.checkOut,
    onSuccess: () => {
      message.success('เช็คเอาท์สำเร็จ')
      queryClient.invalidateQueries({ queryKey: ['today-departures'] })
      queryClient.invalidateQueries({ queryKey: ['in-house'] })
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      setCheckOutFlowOpen(false)
      setFolioModalOpen(false)
    },
    onError: () => message.error('เกิดข้อผิดพลาด'),
  })

  const checkInPaymentMutation = useMutation({
    mutationFn: ({ folioId, data }: any) => folioService.addPayment(folioId, data),
    onSuccess: () => {
      message.success('รับชำระเงินเช็คอินสำเร็จ')
      setCheckInPaymentOpen(false)
      checkInPaymentForm.resetFields()
      if (selectedBooking) loadFolio(selectedBooking.id)
    },
    onError: () => message.error('เกิดข้อผิดพลาด'),
  })

  const addChargeMutation = useMutation({
    mutationFn: ({ folioId, data }: any) => folioService.addCharge(folioId, data),
    onSuccess: () => {
      message.success('เพิ่มรายการสำเร็จ')
      if (selectedBooking) loadFolio(selectedBooking.id)
      setChargeModalOpen(false)
      chargeForm.resetFields()
    },
  })

  // Inline charge mutation used inside check-out flow modal
  const coAddChargeMutation = useMutation({
    mutationFn: ({ folioId, data }: any) => folioService.addCharge(folioId, data),
    onSuccess: () => {
      message.success('เพิ่มรายการสำเร็จ')
      if (selectedBooking) loadFolio(selectedBooking.id)
      coChargeForm.resetFields()
      coChargeForm.setFieldsValue({ quantity: 1, type: FolioItemType.MINIBAR })
    },
    onError: () => message.error('เกิดข้อผิดพลาด'),
  })

  // Payment mutation used inside check-out flow modal
  const coPaymentMutation = useMutation({
    mutationFn: ({ folioId, data }: any) => folioService.addPayment(folioId, data),
    onSuccess: () => {
      message.success('รับชำระเงินสำเร็จ')
      if (selectedBooking) loadFolio(selectedBooking.id)
      coPaymentForm.resetFields()
    },
    onError: () => message.error('เกิดข้อผิดพลาด'),
  })

  const addPaymentMutation = useMutation({
    mutationFn: ({ folioId, data }: any) => folioService.addPayment(folioId, data),
    onSuccess: () => {
      message.success('บันทึกการชำระเงินสำเร็จ')
      if (selectedBooking) loadFolio(selectedBooking.id)
      setPaymentModalOpen(false)
      paymentForm.resetFields()
    },
  })

  const handleOpenFolio = (booking: Booking) => {
    setSelectedBooking(booking)
    loadFolio(booking.id)
    setFolioModalOpen(true)
  }

  const handleCheckIn = (booking: Booking) => {
    setSelectedBooking(booking)
    checkInForm.setFieldValue('roomId', booking.roomId)
    setCheckInModalOpen(true)
  }

  // Open check-out flow modal (load folio first, then open)
  const handleCheckOut = async (booking: Booking) => {
    setSelectedBooking(booking)
    await loadFolio(booking.id)
    coChargeForm.setFieldsValue({ quantity: 1, type: FolioItemType.MINIBAR })
    setCheckOutFlowOpen(true)
    setFolioModalOpen(false)
  }

  const bookingColumns = (showCheckIn: boolean, showCheckOut: boolean) => [
    {
      title: t('bookings.bookingCode'),
      dataIndex: 'bookingCode',
      render: (v: string) => <span className="font-mono font-semibold text-primary-600 text-sm">{v}</span>,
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
      render: (v: string) => v ? <Tag>{v}</Tag> : <Tag color="orange">ยังไม่ได้กำหนด</Tag>,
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
      title: t('common.actions'),
      render: (_: any, record: Booking) => (
        <Space size={4} wrap>
          <Button size="small" icon={<FileTextOutlined />} onClick={() => handleOpenFolio(record)}>
            {!isMobile && 'Folio'}
          </Button>
          {showCheckIn && record.status === BookingStatus.CONFIRMED && (
            <Button
              size="small"
              type="primary"
              icon={<LoginOutlined />}
              onClick={() => handleCheckIn(record)}
            >
              {!isMobile && t('frontdesk.checkIn')}
            </Button>
          )}
          {showCheckOut && record.status === BookingStatus.CHECKED_IN && (
            <Button
              size="small"
              danger
              icon={<LogoutOutlined />}
              onClick={() => handleCheckOut(record)}
            >
              {!isMobile && t('frontdesk.checkOut')}
            </Button>
          )}
        </Space>
      ),
    },
  ]

  const folioTotal = folio?.items?.reduce((sum, i) => sum + i.amount, 0) ?? 0
  const { serviceCharge, vat, total } = calcBillSummary(folioTotal)
  const totalPaid = folio?.payments?.reduce((sum, p) => sum + p.amount, 0) ?? 0
  const balance = total - totalPaid

  const mw = (w: number) => isMobile ? 'calc(100vw - 32px)' : w

  const billSummaryBlock = () => (
    <div className="flex justify-end">
      <div className="space-y-1 text-sm" style={{ minWidth: 220 }}>
        <div className="flex justify-between gap-8">
          <span className="text-gray-500">{t('billing.summary.subtotal')}</span>
          <span>฿{formatCurrency(folioTotal)}</span>
        </div>
        <div className="flex justify-between gap-8">
          <span className="text-gray-500">{t('billing.summary.serviceCharge')}</span>
          <span>฿{formatCurrency(serviceCharge)}</span>
        </div>
        <div className="flex justify-between gap-8">
          <span className="text-gray-500">{t('billing.summary.vat')}</span>
          <span>฿{formatCurrency(vat)}</span>
        </div>
        <Divider style={{ margin: '8px 0' }} />
        <div className="flex justify-between gap-8 font-bold text-base">
          <span>{t('billing.summary.total')}</span>
          <span className="text-primary-600">฿{formatCurrency(total)}</span>
        </div>
        <div className="flex justify-between gap-8 text-green-600">
          <span>{t('billing.summary.totalPaid')}</span>
          <span>฿{formatCurrency(totalPaid)}</span>
        </div>
        <div className={`flex justify-between gap-8 font-semibold ${balance > 0 ? 'text-red-500' : 'text-green-600'}`}>
          <span>{t('billing.summary.balance')}</span>
          <span>฿{formatCurrency(balance)}</span>
        </div>
      </div>
    </div>
  )

  return (
    <div className="pb-6">
      <div className="page-header">
        <Title level={4} style={{ margin: 0 }}>{t('frontdesk.title')}</Title>
        <Button
          type="primary"
          icon={<UserAddOutlined />}
          onClick={() => setWalkInModalOpen(true)}
        >
          Walk-in
        </Button>
      </div>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        size={isMobile ? 'small' : 'middle'}
      >
        <TabPane tab={`${t('frontdesk.todayArrivals')} (${arrivals.length})`} key="arrivals">
          <div className="section-card">
            <Table
              rowKey="id"
              columns={bookingColumns(true, false)}
              dataSource={arrivals}
              loading={arrivalsLoading}
              pagination={false}
              scroll={{ x: 400 }}
              size={isMobile ? 'small' : 'middle'}
            />
          </div>
        </TabPane>

        <TabPane tab={`${t('frontdesk.inHouse')} (${inHouse.length})`} key="inhouse">
          <div className="section-card">
            <Table
              rowKey="id"
              columns={bookingColumns(false, false)}
              dataSource={inHouse}
              loading={inHouseLoading}
              pagination={false}
              scroll={{ x: 400 }}
              size={isMobile ? 'small' : 'middle'}
            />
          </div>
        </TabPane>

        <TabPane tab={`${t('frontdesk.todayDepartures')} (${departures.length})`} key="departures">
          <div className="section-card">
            <Table
              rowKey="id"
              columns={bookingColumns(false, true)}
              dataSource={departures}
              loading={departuresLoading}
              pagination={false}
              scroll={{ x: 400 }}
              size={isMobile ? 'small' : 'middle'}
            />
          </div>
        </TabPane>
      </Tabs>

      {/* Walk-in Modal */}
      <Modal
        title={<Space><UserAddOutlined /> Walk-in Check-in</Space>}
        open={walkInModalOpen}
        onCancel={() => { setWalkInModalOpen(false); walkInForm.resetFields() }}
        onOk={() => walkInForm.submit()}
        confirmLoading={walkInMutation.isPending}
        okText="เช็คอินเลย"
        width={mw(540)}
      >
        <Form
          form={walkInForm}
          layout="vertical"
          onFinish={(v) => {
            walkInMutation.mutate({
              ...v,
              checkOutDate: v.checkOutDate.format('YYYY-MM-DD'),
            })
          }}
          initialValues={{ guestCount: 1 }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
            <Form.Item name="customerName" label="ชื่อผู้เข้าพัก" rules={[{ required: true, message: 'กรุณากรอกชื่อ' }]}>
              <Input placeholder="ชื่อ-นามสกุล" />
            </Form.Item>
            <Form.Item name="customerPhone" label="เบอร์โทร" rules={[{ required: true, message: 'กรุณากรอกเบอร์โทร' }]}>
              <Input placeholder="0812345678" />
            </Form.Item>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
            <Form.Item name="idCardNumber" label="เลขบัตรประชาชน">
              <Input placeholder="1234567890123" />
            </Form.Item>
            <Form.Item name="guestCount" label="จำนวนผู้เข้าพัก" rules={[{ required: true }]}>
              <InputNumber min={1} max={20} style={{ width: '100%' }} />
            </Form.Item>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
            <Form.Item name="checkOutDate" label="วันเช็คเอาท์" rules={[{ required: true, message: 'กรุณาเลือกวันเช็คเอาท์' }]}>
              <DatePicker
                style={{ width: '100%' }}
                disabledDate={(d) => d.isBefore(dayjs().add(1, 'day'), 'day')}
                format="DD/MM/YYYY"
              />
            </Form.Item>
            <Form.Item name="roomId" label="ห้องพัก" rules={[{ required: true, message: 'กรุณาเลือกห้อง' }]}>
              <Select
                placeholder="เลือกห้อง"
                options={vacantRooms.map((r) => ({
                  value: r.id,
                  label: `ห้อง ${r.roomNumber} — ${r.roomType} ฿${formatCurrency(r.pricePerNight)}/คืน`,
                }))}
              />
            </Form.Item>
          </div>
          <Form.Item name="notes" label="หมายเหตุ">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>

      {/* Check-in Modal */}
      <Modal
        title={`${t('frontdesk.checkIn')} - ${selectedBooking?.customerName}`}
        open={checkInModalOpen}
        onCancel={() => setCheckInModalOpen(false)}
        onOk={() => checkInForm.submit()}
        confirmLoading={checkInMutation.isPending}
        width={mw(480)}
      >
        <Form
          form={checkInForm}
          layout="vertical"
          onFinish={(v) => {
            if (selectedBooking) {
              checkInMutation.mutate({ id: selectedBooking.id, roomId: v.roomId })
            }
          }}
        >
          <Form.Item
            name="roomId"
            label={t('frontdesk.assignRoom')}
            rules={[{ required: true, message: t('validation.required') }]}
          >
            <Select
              options={availableRooms.map((r) => ({
                value: r.id,
                label: `ห้อง ${r.roomNumber} - ${t(`rooms.types.${r.roomType}`)} ฿${formatCurrency(r.pricePerNight)}`,
              }))}
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* Check-in Payment Modal — auto-opens after check-in */}
      <Modal
        title={<Space><LoginOutlined /> รับชำระเงิน ณ เช็คอิน — {selectedBooking?.customerName}</Space>}
        open={checkInPaymentOpen}
        onCancel={() => { setCheckInPaymentOpen(false); checkInPaymentForm.resetFields() }}
        footer={[
          <Button key="skip" onClick={() => { setCheckInPaymentOpen(false); checkInPaymentForm.resetFields() }}>
            ข้ามไปก่อน
          </Button>,
          <Button
            key="pay"
            type="primary"
            icon={<LoginOutlined />}
            loading={checkInPaymentMutation.isPending}
            onClick={() => checkInPaymentForm.submit()}
          >
            รับชำระเงิน
          </Button>,
        ]}
        width={mw(480)}
      >
        {folio && (
          <>
            <div style={{ background: '#eff6ff', borderRadius: 8, padding: 16, marginBottom: 16 }}>
              <div className="text-sm text-gray-500 mb-2 font-medium">รายการค่าห้องพัก</div>
              {folio.items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm py-0.5">
                  <span>{item.description}</span>
                  <span>฿{formatCurrency(item.amount)}</span>
                </div>
              ))}
              <Divider style={{ margin: '10px 0' }} />
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Service charge + VAT</span>
                <span>฿{formatCurrency(serviceCharge + vat)}</span>
              </div>
              <div className="flex justify-between font-bold text-base mt-1">
                <span>ยอดสุทธิ</span>
                <span style={{ color: '#1677ff' }}>฿{formatCurrency(total)}</span>
              </div>
            </div>
            <Form
              form={checkInPaymentForm}
              layout="vertical"
              onFinish={(v) => {
                if (folio) checkInPaymentMutation.mutate({ folioId: folio.id, data: v })
              }}
            >
              <Form.Item name="paymentMethod" label={t('billing.paymentMethod')} rules={[{ required: true }]}>
                <Select
                  options={Object.values(PaymentMethod).map((m) => ({
                    value: m,
                    label: t(`billing.methods.${m}`),
                  }))}
                />
              </Form.Item>
              <Form.Item name="amount" label={t('billing.amount')} rules={[{ required: true }]}>
                <InputNumber min={0} prefix="฿" style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item name="referenceNumber" label={t('billing.referenceNumber')}>
                <Input placeholder="เลขอ้างอิง (ถ้ามี)" />
              </Form.Item>
            </Form>
          </>
        )}
      </Modal>

      {/* Check-Out Flow Modal — add extra charges + collect payment + confirm */}
      <Modal
        title={
          <Space>
            <LogoutOutlined />
            เช็คเอาท์ — {selectedBooking?.customerName}
            {selectedBooking?.room && <Tag>{selectedBooking.room.roomNumber}</Tag>}
          </Space>
        }
        open={checkOutFlowOpen}
        onCancel={() => {
          setCheckOutFlowOpen(false)
          coChargeForm.resetFields()
          coPaymentForm.resetFields()
        }}
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <span style={{ fontWeight: 600, color: balance > 0 ? '#ef4444' : '#16a34a' }}>
              {balance > 0
                ? `ยอดค้างชำระ: ฿${formatCurrency(balance)}`
                : '✓ ชำระครบแล้ว'}
            </span>
            <Space>
              <Button onClick={() => { setCheckOutFlowOpen(false); coChargeForm.resetFields(); coPaymentForm.resetFields() }}>
                ยกเลิก
              </Button>
              <Button
                danger
                type="primary"
                icon={<LogoutOutlined />}
                disabled={balance > 0}
                loading={checkOutMutation.isPending}
                onClick={() => selectedBooking && checkOutMutation.mutate(selectedBooking.id)}
              >
                ยืนยันเช็คเอาท์
              </Button>
            </Space>
          </div>
        }
        width={mw(720)}
      >
        {folio && (
          <div className="space-y-5">
            {/* Section 1: Current Bill Items */}
            <div>
              <div className="font-semibold mb-2">รายการค่าใช้จ่าย</div>
              <Table
                rowKey="id"
                size="small"
                pagination={false}
                dataSource={folio.items}
                scroll={{ x: 360 }}
                columns={[
                  { title: 'ประเภท', dataIndex: 'type', render: (v: FolioItemType) => t(`frontdesk.charges.${v}`), responsive: ['sm' as const] },
                  { title: 'รายการ', dataIndex: 'description' },
                  { title: 'จำนวน', dataIndex: 'quantity', align: 'center' as const, responsive: ['sm' as const] },
                  { title: 'ราคา/หน่วย', dataIndex: 'unitPrice', render: (v: number) => `฿${formatCurrency(v)}`, responsive: ['sm' as const] },
                  { title: 'รวม', dataIndex: 'amount', render: (v: number) => `฿${formatCurrency(v)}`, align: 'right' as const },
                ]}
              />
            </div>

            {/* Section 2: Add Additional Charges (Snack Bar / Minibar) */}
            <div style={{ background: '#fff7ed', borderRadius: 8, padding: 16 }}>
              <div className="font-semibold mb-3" style={{ color: '#c2410c' }}>
                <PlusOutlined /> เพิ่มค่าใช้จ่าย — Snack Bar / มินิบาร์ / บริการอื่น ๆ
              </div>
              <Form
                form={coChargeForm}
                layout="vertical"
                initialValues={{ quantity: 1, type: FolioItemType.MINIBAR }}
                onFinish={(v) => {
                  if (folio) {
                    coAddChargeMutation.mutate({
                      folioId: folio.id,
                      data: { ...v, amount: v.quantity * v.unitPrice },
                    })
                  }
                }}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                  <Form.Item name="type" label="ประเภท" rules={[{ required: true }]}>
                    <Select
                      options={Object.values(FolioItemType)
                        .filter((t_) => t_ !== FolioItemType.ROOM)
                        .map((t_) => ({ value: t_, label: t(`frontdesk.charges.${t_}`) }))}
                    />
                  </Form.Item>
                  <Form.Item name="description" label="รายการ" rules={[{ required: true, message: 'กรุณาระบุรายการ' }]}>
                    <Input placeholder="เช่น น้ำดื่ม, เบียร์, ขนม" />
                  </Form.Item>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4">
                  <Form.Item name="quantity" label="จำนวน" rules={[{ required: true }]}>
                    <InputNumber min={1} style={{ width: '100%' }} />
                  </Form.Item>
                  <Form.Item name="unitPrice" label="ราคา/หน่วย (฿)" rules={[{ required: true, message: 'กรุณาระบุราคา' }]}>
                    <InputNumber min={0} prefix="฿" style={{ width: '100%' }} />
                  </Form.Item>
                  <Form.Item label=" " style={{ marginBottom: 0 }}>
                    <Button
                      type="dashed"
                      htmlType="submit"
                      loading={coAddChargeMutation.isPending}
                      icon={<PlusOutlined />}
                      style={{ width: '100%' }}
                    >
                      เพิ่มรายการ
                    </Button>
                  </Form.Item>
                </div>
              </Form>
            </div>

            {/* Section 3: Bill Summary */}
            <div style={{ background: '#f9fafb', borderRadius: 8, padding: 16 }}>
              <div className="font-semibold mb-3">สรุปยอด</div>
              {billSummaryBlock()}
            </div>

            {/* Section 4: Payment — only shown when there is an outstanding balance */}
            {balance > 0 && (
              <div style={{ background: '#f0fdf4', borderRadius: 8, padding: 16 }}>
                <div className="font-semibold mb-3" style={{ color: '#15803d' }}>
                  รับชำระเงิน — ยอดค้าง ฿{formatCurrency(balance)}
                </div>
                <Form
                  form={coPaymentForm}
                  layout="vertical"
                  initialValues={{ amount: Math.ceil(balance), paymentMethod: PaymentMethod.CASH }}
                  onFinish={(v) => {
                    if (folio) coPaymentMutation.mutate({ folioId: folio.id, data: v })
                  }}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4">
                    <Form.Item name="paymentMethod" label={t('billing.paymentMethod')} rules={[{ required: true }]}>
                      <Select
                        options={Object.values(PaymentMethod).map((m) => ({
                          value: m,
                          label: t(`billing.methods.${m}`),
                        }))}
                      />
                    </Form.Item>
                    <Form.Item name="amount" label={t('billing.amount')} rules={[{ required: true }]}>
                      <InputNumber min={0} prefix="฿" style={{ width: '100%' }} />
                    </Form.Item>
                    <Form.Item label=" ">
                      <Button
                        type="primary"
                        htmlType="submit"
                        loading={coPaymentMutation.isPending}
                        style={{ width: '100%' }}
                      >
                        รับชำระ
                      </Button>
                    </Form.Item>
                  </div>
                  <Form.Item name="referenceNumber" label={t('billing.referenceNumber')} style={{ marginBottom: 0 }}>
                    <Input placeholder="เลขอ้างอิง (ถ้ามี)" />
                  </Form.Item>
                </Form>

                {/* Payment history */}
                {folio.payments?.length > 0 && (
                  <div className="mt-3">
                    <div className="text-xs text-gray-500 mb-1">ประวัติการชำระ</div>
                    {folio.payments.map((p) => (
                      <div key={p.id} className="flex justify-between text-sm">
                        <span className="text-gray-500">{t(`billing.methods.${p.paymentMethod}`)}</span>
                        <span>฿{formatCurrency(p.amount)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Show payment history when balance is 0 */}
            {balance <= 0 && folio.payments?.length > 0 && (
              <div>
                <div className="text-sm font-semibold mb-1">ประวัติการชำระ</div>
                {folio.payments.map((p) => (
                  <div key={p.id} className="flex justify-between text-sm py-0.5">
                    <span className="text-gray-500">{t(`billing.methods.${p.paymentMethod}`)}</span>
                    <span className="text-green-600">฿{formatCurrency(p.amount)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Folio Modal */}
      <Modal
        title={`${t('frontdesk.folio.title')} - ${selectedBooking?.customerName}`}
        open={folioModalOpen}
        onCancel={() => { setFolioModalOpen(false); setFolio(undefined) }}
        width={mw(680)}
        footer={
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'flex-end' }}>
            <Button onClick={() => setChargeModalOpen(true)} icon={<PlusOutlined />}>
              {t('frontdesk.addCharge')}
            </Button>
            <Button type="primary" onClick={() => setPaymentModalOpen(true)} icon={<PlusOutlined />}>
              ชำระเงิน
            </Button>
            {selectedBooking?.status === BookingStatus.CHECKED_IN && (
              <Button
                danger
                icon={<LogoutOutlined />}
                onClick={() => selectedBooking && handleCheckOut(selectedBooking)}
              >
                {t('frontdesk.checkOut')}
              </Button>
            )}
          </div>
        }
      >
        {folio && (
          <div>
            {/* Charges */}
            <div className="font-semibold mb-2">{t('frontdesk.folio.items')}</div>
            <Table
              rowKey="id"
              size="small"
              pagination={false}
              dataSource={folio.items}
              scroll={{ x: 360 }}
              columns={[
                { title: 'ประเภท', dataIndex: 'type', render: (v: FolioItemType) => t(`frontdesk.charges.${v}`), responsive: ['sm' as const] },
                { title: 'รายการ', dataIndex: 'description' },
                { title: 'จำนวน', dataIndex: 'quantity', align: 'center' as const, responsive: ['sm' as const] },
                { title: 'ราคา/หน่วย', dataIndex: 'unitPrice', render: (v: number) => `฿${formatCurrency(v)}`, responsive: ['sm' as const] },
                { title: 'รวม', dataIndex: 'amount', render: (v: number) => `฿${formatCurrency(v)}`, align: 'right' as const },
              ]}
            />

            <Divider />
            {billSummaryBlock()}

            {/* Payments */}
            {folio.payments?.length > 0 && (
              <>
                <Divider />
                <div className="font-semibold mb-2">{t('frontdesk.folio.payments')}</div>
                {folio.payments.map((p) => (
                  <div key={p.id} className="flex justify-between text-sm py-1">
                    <span className="text-gray-500">{t(`billing.methods.${p.paymentMethod}`)}</span>
                    <span>฿{formatCurrency(p.amount)}</span>
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </Modal>

      {/* Add Charge Modal */}
      <Modal
        title={t('frontdesk.addCharge')}
        open={chargeModalOpen}
        onCancel={() => { setChargeModalOpen(false); chargeForm.resetFields() }}
        onOk={() => chargeForm.submit()}
        confirmLoading={addChargeMutation.isPending}
        width={mw(480)}
      >
        <Form
          form={chargeForm}
          layout="vertical"
          onFinish={(v) => {
            if (folio) addChargeMutation.mutate({ folioId: folio.id, data: { ...v, amount: v.quantity * v.unitPrice } })
          }}
          initialValues={{ quantity: 1 }}
        >
          <Form.Item name="type" label="ประเภท" rules={[{ required: true }]}>
            <Select
              options={Object.values(FolioItemType).map((t_) => ({
                value: t_,
                label: t(`frontdesk.charges.${t_}`),
              }))}
            />
          </Form.Item>
          <Form.Item name="description" label="รายการ" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
            <Form.Item name="quantity" label="จำนวน" rules={[{ required: true }]}>
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="unitPrice" label="ราคา/หน่วย" rules={[{ required: true }]}>
              <InputNumber min={0} prefix="฿" style={{ width: '100%' }} />
            </Form.Item>
          </div>
        </Form>
      </Modal>

      {/* Payment Modal */}
      <Modal
        title="รับชำระเงิน"
        open={paymentModalOpen}
        onCancel={() => { setPaymentModalOpen(false); paymentForm.resetFields() }}
        onOk={() => paymentForm.submit()}
        confirmLoading={addPaymentMutation.isPending}
        width={mw(480)}
      >
        <Form
          form={paymentForm}
          layout="vertical"
          onFinish={(v) => {
            if (folio) addPaymentMutation.mutate({ folioId: folio.id, data: v })
          }}
          initialValues={{ amount: balance > 0 ? Math.ceil(balance) : 0 }}
        >
          <Form.Item name="paymentMethod" label={t('billing.paymentMethod')} rules={[{ required: true }]}>
            <Select
              options={Object.values(PaymentMethod).map((m) => ({
                value: m,
                label: t(`billing.methods.${m}`),
              }))}
            />
          </Form.Item>
          <Form.Item name="amount" label={t('billing.amount')} rules={[{ required: true }]}>
            <InputNumber min={0} prefix="฿" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="referenceNumber" label={t('billing.referenceNumber')}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
