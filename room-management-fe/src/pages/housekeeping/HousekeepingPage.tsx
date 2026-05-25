import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Row, Col, Card, Button, Tag, Space, Typography, App } from 'antd'
import {
  CheckCircleOutlined, WarningOutlined, ToolOutlined, ClockCircleOutlined,
} from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { roomService } from '@/services/roomService'
import { Room, RoomStatus } from '@/types'

const { Title } = Typography

export default function HousekeepingPage() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { message, modal } = App.useApp()

  const { data: rooms = [] } = useQuery({
    queryKey: ['rooms-housekeeping'],
    queryFn: () => roomService.getAll({ isActive: true }),
    refetchInterval: 30000,
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: RoomStatus }) =>
      roomService.updateStatus(id, status),
    onSuccess: () => {
      message.success('อัพเดตสถานะสำเร็จ')
      queryClient.invalidateQueries({ queryKey: ['rooms-housekeeping'] })
    },
  })

  const handleMarkClean = (room: Room) => {
    modal.confirm({
      title: `ยืนยันทำความสะอาดห้อง ${room.roomNumber}?`,
      icon: <CheckCircleOutlined style={{ color: '#52c41a' }} />,
      onOk: () => statusMutation.mutate({ id: room.id, status: RoomStatus.CLEAN }),
    })
  }

  const handleReportMaintenance = (room: Room) => {
    modal.confirm({
      title: `แจ้งซ่อมห้อง ${room.roomNumber}?`,
      icon: <WarningOutlined style={{ color: '#faad14' }} />,
      onOk: () => statusMutation.mutate({ id: room.id, status: RoomStatus.MAINTENANCE }),
    })
  }

  const dirtyRooms = rooms.filter((r) => r.status === RoomStatus.DIRTY)
  const maintenanceRooms = rooms.filter((r) => r.status === RoomStatus.MAINTENANCE)
  const cleanRooms = rooms.filter((r) => r.status === RoomStatus.CLEAN || r.status === RoomStatus.VACANT)

  const statusIcon: Record<string, React.ReactNode> = {
    [RoomStatus.DIRTY]:       <ClockCircleOutlined style={{ color: '#faad14' }} />,
    [RoomStatus.MAINTENANCE]: <ToolOutlined style={{ color: '#8c8c8c' }} />,
    [RoomStatus.CLEAN]:       <CheckCircleOutlined style={{ color: '#52c41a' }} />,
    [RoomStatus.VACANT]:      <CheckCircleOutlined style={{ color: '#52c41a' }} />,
    [RoomStatus.OCCUPIED]:    <CheckCircleOutlined style={{ color: '#ff4d4f' }} />,
    [RoomStatus.RESERVED]:    <CheckCircleOutlined style={{ color: '#1677ff' }} />,
  }

  const renderRoom = (room: Room) => (
    <Col key={room.id} xs={12} sm={8} md={6} xl={4}>
      <Card
        size="small"
        className={`room-card status-${room.status.toLowerCase()}`}
        styles={{ body: { padding: 10 } }}
      >
        <div className="flex items-start justify-between mb-1">
          <span className="text-lg font-bold text-gray-800">{room.roomNumber}</span>
          {statusIcon[room.status]}
        </div>
        <div className="text-xs text-gray-500 mb-1 truncate">{t(`rooms.types.${room.roomType}`)}</div>
        <Tag
          color={
            room.status === RoomStatus.DIRTY ? 'warning' :
            room.status === RoomStatus.MAINTENANCE ? 'default' :
            'success'
          }
          style={{ fontSize: 10, marginBottom: 6, lineHeight: '18px' }}
        >
          {t(`rooms.statuses.${room.status}`)}
        </Tag>

        {room.status === RoomStatus.DIRTY && (
          <Space direction="vertical" style={{ width: '100%' }} size={4}>
            <Button
              size="small"
              type="primary"
              block
              icon={<CheckCircleOutlined />}
              onClick={() => handleMarkClean(room)}
              loading={statusMutation.isPending}
            >
              {t('housekeeping.markClean')}
            </Button>
            <Button
              size="small"
              block
              icon={<ToolOutlined />}
              onClick={() => handleReportMaintenance(room)}
              loading={statusMutation.isPending}
            >
              {t('housekeeping.reportMaintenance')}
            </Button>
          </Space>
        )}

        {room.status === RoomStatus.MAINTENANCE && (
          <Button
            size="small"
            type="primary"
            block
            icon={<CheckCircleOutlined />}
            onClick={() => statusMutation.mutate({ id: room.id, status: RoomStatus.CLEAN })}
            loading={statusMutation.isPending}
          >
            ซ่อมเสร็จแล้ว
          </Button>
        )}
      </Card>
    </Col>
  )

  return (
    <div className="pb-6">
      <div className="page-header">
        <Title level={4} style={{ margin: 0 }}>{t('housekeeping.title')}</Title>
      </div>

      {/* Summary — 3 columns on all sizes */}
      <Row gutter={[12, 12]} className="mb-6">
        <Col xs={8}>
          <Card bordered={false} className="shadow-card text-center" styles={{ body: { padding: '14px 8px' } }}>
            <div className="text-2xl font-bold text-yellow-500">{dirtyRooms.length}</div>
            <div className="text-xs text-gray-500">{t('rooms.statuses.DIRTY')}</div>
          </Card>
        </Col>
        <Col xs={8}>
          <Card bordered={false} className="shadow-card text-center" styles={{ body: { padding: '14px 8px' } }}>
            <div className="text-2xl font-bold text-gray-500">{maintenanceRooms.length}</div>
            <div className="text-xs text-gray-500">{t('rooms.statuses.MAINTENANCE')}</div>
          </Card>
        </Col>
        <Col xs={8}>
          <Card bordered={false} className="shadow-card text-center" styles={{ body: { padding: '14px 8px' } }}>
            <div className="text-2xl font-bold text-green-500">{cleanRooms.length}</div>
            <div className="text-xs text-gray-500">พร้อมขาย</div>
          </Card>
        </Col>
      </Row>

      {/* Dirty Rooms */}
      {dirtyRooms.length > 0 && (
        <>
          <div className="flex items-center gap-2 mb-3">
            <ClockCircleOutlined style={{ color: '#faad14' }} />
            <Title level={5} style={{ margin: 0 }}>รอทำความสะอาด ({dirtyRooms.length})</Title>
          </div>
          <Row gutter={[10, 10]} className="mb-6">
            {dirtyRooms.map(renderRoom)}
          </Row>
        </>
      )}

      {/* Maintenance Rooms */}
      {maintenanceRooms.length > 0 && (
        <>
          <div className="flex items-center gap-2 mb-3">
            <ToolOutlined style={{ color: '#8c8c8c' }} />
            <Title level={5} style={{ margin: 0 }}>ซ่อมบำรุง ({maintenanceRooms.length})</Title>
          </div>
          <Row gutter={[10, 10]} className="mb-6">
            {maintenanceRooms.map(renderRoom)}
          </Row>
        </>
      )}

      {/* All Rooms */}
      <div className="flex items-center gap-2 mb-3">
        <Title level={5} style={{ margin: 0 }}>ห้องทั้งหมด ({rooms.length})</Title>
      </div>
      <Row gutter={[10, 10]}>
        {rooms.map(renderRoom)}
      </Row>
    </div>
  )
}
