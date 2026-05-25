import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Button, Table, Tag, Space, Select, Typography,
  App, Tooltip, Switch, Modal, Form, Input, InputNumber, Radio, Grid,
} from 'antd'
import { PlusOutlined, EditOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { roomService } from '@/services/roomService'
import { Room, RoomStatus, RoomType, RoomFormData } from '@/types'
import RoomStatusBadge from '@/components/common/RoomStatusBadge'
import { formatCurrency, roomTypeColor } from '@/utils/helpers'
import { useAuthStore } from '@/store/authStore'
import { UserRole } from '@/types'

const { Title } = Typography
const { useBreakpoint } = Grid

export default function RoomsPage() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { message } = App.useApp()
  const { user } = useAuthStore()
  const isAdmin = user?.role === UserRole.ADMIN
  const screens = useBreakpoint()
  const isMobile = !screens.sm

  const [filterStatus, setFilterStatus] = useState<RoomStatus | undefined>()
  const [filterType, setFilterType] = useState<RoomType | undefined>()
  const [modalOpen, setModalOpen] = useState(false)
  const [editRoom, setEditRoom] = useState<Room | undefined>()
  const [statusModalOpen, setStatusModalOpen] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState<Room | undefined>()
  const [form] = Form.useForm()

  const { data: rooms = [], isLoading } = useQuery({
    queryKey: ['rooms', filterStatus, filterType],
    queryFn: () => roomService.getAll({ status: filterStatus, type: filterType }),
  })

  const createMutation = useMutation({
    mutationFn: roomService.create,
    onSuccess: () => {
      message.success('บันทึกสำเร็จ')
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      setModalOpen(false)
      form.resetFields()
    },
    onError: () => message.error('เกิดข้อผิดพลาด'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<RoomFormData> }) =>
      roomService.update(id, data),
    onSuccess: () => {
      message.success('อัพเดตสำเร็จ')
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      setModalOpen(false)
      setEditRoom(undefined)
      form.resetFields()
    },
    onError: () => message.error('เกิดข้อผิดพลาด'),
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: RoomStatus }) =>
      roomService.updateStatus(id, status),
    onSuccess: () => {
      message.success('อัพเดตสถานะสำเร็จ')
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      setStatusModalOpen(false)
    },
    onError: () => message.error('เกิดข้อผิดพลาด'),
  })

  const toggleMutation = useMutation({
    mutationFn: roomService.toggleActive,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
    },
  })

  const handleOpenModal = (room?: Room) => {
    setEditRoom(room)
    if (room) {
      form.setFieldsValue(room)
    } else {
      form.resetFields()
    }
    setModalOpen(true)
  }

  const handleSubmit = (values: RoomFormData) => {
    if (editRoom) {
      updateMutation.mutate({ id: editRoom.id, data: values })
    } else {
      createMutation.mutate(values)
    }
  }

  const columns = [
    {
      title: t('rooms.roomNumber'),
      dataIndex: 'roomNumber',
      key: 'roomNumber',
      sorter: (a: Room, b: Room) => a.roomNumber.localeCompare(b.roomNumber),
      render: (v: string) => <span className="font-semibold text-base">{v}</span>,
    },
    {
      title: t('rooms.roomType'),
      dataIndex: 'roomType',
      key: 'roomType',
      render: (v: RoomType) => (
        <Tag color={roomTypeColor[v]}>{t(`rooms.types.${v}`)}</Tag>
      ),
    },
    {
      title: t('rooms.floor'),
      dataIndex: 'floor',
      key: 'floor',
      responsive: ['md' as const],
      render: (v: number) => v ? `ชั้น ${v}` : '-',
    },
    {
      title: t('rooms.pricePerNight'),
      dataIndex: 'pricePerNight',
      key: 'pricePerNight',
      responsive: ['sm' as const],
      render: (v: number) => `฿${formatCurrency(v)}`,
      sorter: (a: Room, b: Room) => a.pricePerNight - b.pricePerNight,
    },
    {
      title: t('rooms.maxGuests'),
      dataIndex: 'maxGuests',
      key: 'maxGuests',
      responsive: ['md' as const],
      render: (v: number) => `${v} คน`,
    },
    {
      title: t('rooms.status'),
      dataIndex: 'status',
      key: 'status',
      render: (v: RoomStatus) => <RoomStatusBadge status={v} />,
    },
    {
      title: t('common.active'),
      dataIndex: 'isActive',
      key: 'isActive',
      responsive: ['md' as const],
      render: (v: boolean, record: Room) => (
        <Switch
          checked={v}
          disabled={!isAdmin}
          onChange={() => toggleMutation.mutate(record.id)}
          size="small"
        />
      ),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      render: (_: any, record: Room) => (
        <Space size={4}>
          <Tooltip title={t('rooms.changeStatus')}>
            <Button
              size="small"
              onClick={() => { setSelectedRoom(record); setStatusModalOpen(true) }}
            >
              {isMobile ? 'สถานะ' : t('rooms.changeStatus')}
            </Button>
          </Tooltip>
          {isAdmin && (
            <Tooltip title={t('common.edit')}>
              <Button
                size="small"
                icon={<EditOutlined />}
                onClick={() => handleOpenModal(record)}
              />
            </Tooltip>
          )}
        </Space>
      ),
    },
  ]

  const modalWidth = isMobile ? 'calc(100vw - 32px)' : 560
  const statusModalWidth = isMobile ? 'calc(100vw - 32px)' : 400

  return (
    <div className="pb-6">
      <div className="page-header">
        <Title level={4} style={{ margin: 0 }}>{t('rooms.title')}</Title>
        {isAdmin && (
          <Button type="primary" icon={<PlusOutlined />} onClick={() => handleOpenModal()}>
            {t('rooms.addRoom')}
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="section-card mb-4">
        <Space wrap>
          <Select
            allowClear
            placeholder={t('rooms.status')}
            style={{ width: isMobile ? 140 : 160 }}
            value={filterStatus}
            onChange={setFilterStatus}
            options={Object.values(RoomStatus).map((s) => ({
              value: s,
              label: t(`rooms.statuses.${s}`),
            }))}
          />
          <Select
            allowClear
            placeholder={t('rooms.roomType')}
            style={{ width: isMobile ? 130 : 140 }}
            value={filterType}
            onChange={setFilterType}
            options={Object.values(RoomType).map((tp) => ({
              value: tp,
              label: t(`rooms.types.${tp}`),
            }))}
          />
          <Button
            onClick={() => { setFilterStatus(undefined); setFilterType(undefined) }}
          >
            {t('common.reset')}
          </Button>
        </Space>
      </div>

      {/* Table */}
      <div className="section-card">
        <Table
          rowKey="id"
          columns={columns}
          dataSource={rooms}
          loading={isLoading}
          pagination={{ pageSize: 20, showSizeChanger: !isMobile }}
          scroll={{ x: 500 }}
          size={isMobile ? 'small' : 'middle'}
        />
      </div>

      {/* Create/Edit Modal */}
      <Modal
        title={editRoom ? t('rooms.editRoom') : t('rooms.addRoom')}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); setEditRoom(undefined); form.resetFields() }}
        onOk={() => form.submit()}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        width={modalWidth}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ maxGuests: 2, roomType: RoomType.STANDARD }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
            <Form.Item
              name="roomNumber"
              label={t('rooms.roomNumber')}
              rules={[{ required: true, message: t('validation.required') }]}
            >
              <Input placeholder="101" />
            </Form.Item>

            <Form.Item
              name="floor"
              label={t('rooms.floor')}
            >
              <InputNumber min={1} max={99} style={{ width: '100%' }} />
            </Form.Item>
          </div>

          <Form.Item
            name="roomType"
            label={t('rooms.roomType')}
            rules={[{ required: true }]}
          >
            <Radio.Group style={{ flexWrap: 'wrap', display: 'flex', gap: 4 }}>
              {Object.values(RoomType).map((rt) => (
                <Radio.Button key={rt} value={rt} style={{ marginBottom: 4 }}>
                  {t(`rooms.types.${rt}`)}
                </Radio.Button>
              ))}
            </Radio.Group>
          </Form.Item>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
            <Form.Item
              name="pricePerNight"
              label={t('rooms.pricePerNight')}
              rules={[{ required: true, message: t('validation.required') }]}
            >
              <InputNumber
                min={0}
                formatter={(v) => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                prefix="฿"
                style={{ width: '100%' }}
              />
            </Form.Item>

            <Form.Item
              name="weekendPrice"
              label={t('rooms.weekendPrice')}
            >
              <InputNumber
                min={0}
                formatter={(v) => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                prefix="฿"
                style={{ width: '100%' }}
              />
            </Form.Item>
          </div>

          <Form.Item
            name="maxGuests"
            label={t('rooms.maxGuests')}
            rules={[{ required: true }]}
          >
            <InputNumber min={1} max={10} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item name="description" label={t('rooms.description')}>
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      {/* Change Status Modal */}
      <Modal
        title={`${t('rooms.changeStatus')} - ห้อง ${selectedRoom?.roomNumber}`}
        open={statusModalOpen}
        onCancel={() => setStatusModalOpen(false)}
        footer={null}
        width={statusModalWidth}
      >
        <div className="grid grid-cols-2 gap-3 mt-4">
          {Object.values(RoomStatus).map((s) => (
            <Button
              key={s}
              block
              type={selectedRoom?.status === s ? 'primary' : 'default'}
              onClick={() => {
                if (selectedRoom) statusMutation.mutate({ id: selectedRoom.id, status: s })
              }}
              loading={statusMutation.isPending}
              style={{ height: 44 }}
            >
              {t(`rooms.statuses.${s}`)}
            </Button>
          ))}
        </div>
      </Modal>
    </div>
  )
}
