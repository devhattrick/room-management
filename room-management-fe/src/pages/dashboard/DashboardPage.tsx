import { useQuery } from '@tanstack/react-query'
import { Row, Col, Card, Spin, Progress, Typography, Grid } from 'antd'
import {
  DollarOutlined,
  LoginOutlined,
  LogoutOutlined,
  RiseOutlined,
  HomeOutlined,
} from '@ant-design/icons'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { useTranslation } from 'react-i18next'
import dayjs from 'dayjs'
import { dashboardService } from '@/services/dashboardService'
import { formatCurrency, formatDate } from '@/utils/helpers'
import { RoomStatus } from '@/types'

const { Title, Text } = Typography
const { useBreakpoint } = Grid

interface KpiCardProps {
  title: string
  value: React.ReactNode
  icon: React.ReactNode
  gradient: string
  iconBg: string
  extra?: React.ReactNode
}

function KpiCard({ title, value, icon, gradient, iconBg, extra }: KpiCardProps) {
  return (
    <div
      className="relative rounded-2xl p-5 overflow-hidden transition-all duration-300 hover:-translate-y-1"
      style={{
        background: 'white',
        boxShadow: '0 4px 16px rgba(17, 24, 39, 0.06), 0 2px 6px rgba(17, 24, 39, 0.04)',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow =
          '0 12px 32px rgba(17, 24, 39, 0.12), 0 4px 12px rgba(17, 24, 39, 0.06)'
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow =
          '0 4px 16px rgba(17, 24, 39, 0.06), 0 2px 6px rgba(17, 24, 39, 0.04)'
      }}
    >
      {/* Left colored edge */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          bottom: 0,
          width: 4,
          background: gradient,
        }}
      />
      {/* Soft background accent */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          top: -30,
          right: -30,
          width: 140,
          height: 140,
          borderRadius: '50%',
          background: gradient,
          opacity: 0.08,
          filter: 'blur(6px)',
        }}
      />
      <div className="flex items-start justify-between relative">
        <div>
          <div className="text-[13px] font-medium text-gray-500 mb-1.5">{title}</div>
          <div className="text-2xl sm:text-[28px] font-bold text-gray-800 leading-tight tracking-tight">
            {value}
          </div>
        </div>
        <div
          className="flex items-center justify-center rounded-xl flex-shrink-0"
          style={{
            width: 44,
            height: 44,
            background: iconBg,
            color: 'white',
            fontSize: 20,
            boxShadow: '0 6px 16px rgba(74, 82, 228, 0.2)',
          }}
        >
          {icon}
        </div>
      </div>
      {extra && <div className="mt-3 relative">{extra}</div>}
    </div>
  )
}

export default function DashboardPage() {
  const { t } = useTranslation()
  const screens = useBreakpoint()
  const isMobile = !screens.sm

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: dashboardService.getStats,
    refetchInterval: 60000,
  })

  const { data: revenueData } = useQuery({
    queryKey: ['dashboard-revenue'],
    queryFn: () => dashboardService.getRevenueData(30),
  })

  const { data: paymentBreakdown } = useQuery({
    queryKey: ['dashboard-payment-breakdown'],
    queryFn: () => dashboardService.getPaymentBreakdown(),
  })

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spin size="large" />
      </div>
    )
  }

  const roomStatusData = stats
    ? [
        { name: t('dashboard.vacantRooms'),      value: stats.vacantRooms,      color: '#10b981', status: RoomStatus.VACANT },
        { name: t('dashboard.reservedRooms'),     value: stats.reservedRooms,    color: '#3b82f6', status: RoomStatus.RESERVED },
        { name: t('dashboard.occupiedRooms'),     value: stats.occupiedRooms,    color: '#ef4444', status: RoomStatus.OCCUPIED },
        { name: t('dashboard.dirtyRooms'),        value: stats.dirtyRooms,       color: '#f59e0b', status: RoomStatus.DIRTY },
        { name: t('dashboard.maintenanceRooms'),  value: stats.maintenanceRooms, color: '#6b7280', status: RoomStatus.MAINTENANCE },
      ]
    : []

  const chartHeight = isMobile ? 220 : 300
  const pieHeight = isMobile ? 170 : 210

  return (
    <div className="pb-8 animate-fade-in-up">
      {/* Hero header */}
      <div className="mb-6">
        <div
          className="rounded-2xl p-5 sm:p-6 relative overflow-hidden"
          style={{
            background:
              'linear-gradient(135deg, #4a52e4 0%, #6272f1 55%, #8196f8 100%)',
            boxShadow: '0 12px 32px rgba(74, 82, 228, 0.25)',
          }}
        >
          <div
            aria-hidden
            style={{
              position: 'absolute',
              top: -60,
              right: -60,
              width: 240,
              height: 240,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255,255,255,0.25) 0%, transparent 65%)',
            }}
          />
          <div
            aria-hidden
            style={{
              position: 'absolute',
              bottom: -80,
              left: '35%',
              width: 220,
              height: 220,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255,255,255,0.12) 0%, transparent 65%)',
            }}
          />
          <div className="relative flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="text-white/80 text-xs sm:text-sm font-medium tracking-wider uppercase">
                {dayjs().format('dddd, DD MMM YYYY')}
              </div>
              <Title
                level={3}
                style={{
                  color: 'white',
                  margin: '4px 0 4px',
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  fontSize: isMobile ? 20 : 26,
                }}
              >
                {t('dashboard.title')}
              </Title>
              <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: isMobile ? 13 : 14 }}>
                Welcome back — here's what's happening at your hotel today.
              </Text>
            </div>
            <div
              className="hidden sm:flex items-center justify-center rounded-2xl"
              style={{
                width: 72,
                height: 72,
                background: 'rgba(255,255,255,0.18)',
                border: '1px solid rgba(255,255,255,0.3)',
                backdropFilter: 'blur(10px)',
              }}
            >
              <HomeOutlined style={{ fontSize: 30, color: 'white' }} />
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <Row gutter={[14, 14]} className="mb-4">
        <Col xs={12} sm={12} xl={6}>
          <KpiCard
            title={t('dashboard.occupancyRate')}
            value={<span>{stats?.occupancyRate ?? 0}<span className="text-base font-semibold text-gray-500 ml-0.5">%</span></span>}
            icon={<RiseOutlined />}
            gradient="linear-gradient(180deg, #6272f1 0%, #4a52e4 100%)"
            iconBg="linear-gradient(135deg, #6272f1 0%, #4a52e4 100%)"
            extra={
              <Progress
                percent={stats?.occupancyRate ?? 0}
                showInfo={false}
                strokeColor={{ '0%': '#6272f1', '100%': '#4a52e4' }}
                trailColor="#eef2ff"
                size="small"
              />
            }
          />
        </Col>

        <Col xs={12} sm={12} xl={6}>
          <KpiCard
            title={t('dashboard.todayRevenue')}
            value={
              <span className="flex items-baseline gap-1">
                <span>฿{formatCurrency(stats?.todayRevenue ?? 0)}</span>
              </span>
            }
            icon={<DollarOutlined />}
            gradient="linear-gradient(180deg, #34d399 0%, #10b981 100%)"
            iconBg="linear-gradient(135deg, #34d399 0%, #10b981 100%)"
            extra={<Text style={{ fontSize: 12, color: '#6b7280' }}>{t('common.baht')}</Text>}
          />
        </Col>

        <Col xs={12} sm={12} xl={6}>
          <KpiCard
            title={t('dashboard.todayCheckIns')}
            value={stats?.todayCheckIns ?? 0}
            icon={<LoginOutlined />}
            gradient="linear-gradient(180deg, #60a5fa 0%, #3b82f6 100%)"
            iconBg="linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)"
          />
        </Col>

        <Col xs={12} sm={12} xl={6}>
          <KpiCard
            title={t('dashboard.todayCheckOuts')}
            value={stats?.todayCheckOuts ?? 0}
            icon={<LogoutOutlined />}
            gradient="linear-gradient(180deg, #fb7185 0%, #ef4444 100%)"
            iconBg="linear-gradient(135deg, #fb7185 0%, #ef4444 100%)"
          />
        </Col>
      </Row>

      <Row gutter={[14, 14]}>
        {/* Revenue Chart */}
        <Col xs={24} lg={16}>
          <Card
            title={
              <div className="flex items-center gap-2">
                <div
                  className="w-1 h-5 rounded-full"
                  style={{ background: 'linear-gradient(180deg, #6272f1 0%, #4a52e4 100%)' }}
                />
                <span className="font-semibold">{t('dashboard.revenueChart')}</span>
              </div>
            }
            bordered={false}
            className="shadow-card"
            styles={{ header: { borderBottom: '1px solid #f3f4f6' } }}
          >
            <ResponsiveContainer width="100%" height={chartHeight}>
              <AreaChart data={revenueData ?? []}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4a52e4" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#4a52e4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 6" stroke="#eef2ff" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(v) => formatDate(v, 'DD/MM')}
                  tick={{ fontSize: 11, fill: '#6b7280' }}
                  interval={isMobile ? 'preserveStartEnd' : undefined}
                  axisLine={{ stroke: '#e5e7eb' }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                  tick={{ fontSize: 11, fill: '#6b7280' }}
                  width={isMobile ? 36 : 44}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(val) => [formatCurrency(Number(val)) + ' บาท', 'รายได้']}
                  labelFormatter={(l) => formatDate(l, 'DD/MM/YYYY')}
                  contentStyle={{
                    borderRadius: 12,
                    border: 'none',
                    boxShadow: '0 8px 24px rgba(17, 24, 39, 0.12)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#4a52e4"
                  strokeWidth={2.5}
                  fill="url(#revenueGrad)"
                  activeDot={{ r: 5, fill: '#4a52e4', stroke: '#fff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </Col>

        {/* Room Status Pie */}
        <Col xs={24} lg={8}>
          <Card
            title={
              <div className="flex items-center gap-2">
                <div
                  className="w-1 h-5 rounded-full"
                  style={{ background: 'linear-gradient(180deg, #10b981 0%, #059669 100%)' }}
                />
                <span className="font-semibold">{t('dashboard.roomStatus')}</span>
              </div>
            }
            bordered={false}
            className="shadow-card"
            styles={{ header: { borderBottom: '1px solid #f3f4f6' } }}
          >
            <ResponsiveContainer width="100%" height={pieHeight}>
              <PieChart>
                <Pie
                  data={roomStatusData.filter((d) => d.value > 0)}
                  cx="50%"
                  cy="50%"
                  innerRadius={isMobile ? 38 : 54}
                  outerRadius={isMobile ? 62 : 84}
                  dataKey="value"
                  paddingAngle={2}
                  stroke="none"
                >
                  {roomStatusData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Legend
                  formatter={(value) => <span style={{ fontSize: 11, color: '#4b5563' }}>{value}</span>}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: 'none',
                    boxShadow: '0 8px 24px rgba(17, 24, 39, 0.12)',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="grid grid-cols-2 gap-2 mt-2">
              {roomStatusData.map((item) => (
                <div
                  key={item.status}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-lg"
                  style={{ background: '#f9fafb' }}
                >
                  <div
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: item.color, boxShadow: `0 0 0 3px ${item.color}22` }}
                  />
                  <span className="text-gray-600 truncate" style={{ fontSize: 12 }}>{item.name}</span>
                  <span className="font-bold ml-auto text-gray-800">{item.value}</span>
                </div>
              ))}
            </div>
          </Card>
        </Col>

        {/* Payment Breakdown */}
        <Col xs={24} lg={8}>
          <Card
            title={
              <div className="flex items-center gap-2">
                <div
                  className="w-1 h-5 rounded-full"
                  style={{ background: 'linear-gradient(180deg, #f59e0b 0%, #d97706 100%)' }}
                />
                <span className="font-semibold">{t('dashboard.paymentBreakdown')}</span>
              </div>
            }
            bordered={false}
            className="shadow-card"
            styles={{ header: { borderBottom: '1px solid #f3f4f6' } }}
          >
            {(paymentBreakdown ?? []).length === 0 && (
              <div className="text-center text-gray-400 text-sm py-6">No data yet</div>
            )}
            {(paymentBreakdown ?? []).map((item) => (
              <div
                key={item.method}
                className="flex items-center justify-between py-3 px-2 rounded-lg hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{
                      background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.15) 0%, rgba(245, 158, 11, 0.05) 100%)',
                      color: '#d97706',
                    }}
                  >
                    <DollarOutlined />
                  </div>
                  <span className="text-sm text-gray-700 font-medium">{t(`billing.methods.${item.method}`)}</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-gray-800">{formatCurrency(item.amount)}</div>
                  <div className="text-xs text-gray-400">{item.count} รายการ</div>
                </div>
              </div>
            ))}
          </Card>
        </Col>

        {/* Monthly Revenue Summary Card */}
        <Col xs={24} lg={16}>
          <div
            className="rounded-2xl p-5 sm:p-6 relative overflow-hidden"
            style={{
              background:
                'linear-gradient(135deg, #1c1e2e 0%, #312e81 55%, #4a52e4 100%)',
              boxShadow: '0 12px 32px rgba(28, 30, 46, 0.3)',
              minHeight: '100%',
            }}
          >
            <div
              aria-hidden
              style={{
                position: 'absolute',
                top: -40,
                right: -40,
                width: 200,
                height: 200,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(255,255,255,0.14) 0%, transparent 65%)',
              }}
            />
            <div className="relative flex items-center justify-between flex-wrap gap-4">
              <div>
                <div className="text-white/60 text-xs uppercase tracking-wider font-medium">
                  {t('dashboard.monthRevenue')}
                </div>
                <div
                  className="font-bold text-white mt-2"
                  style={{ fontSize: isMobile ? '1.75rem' : '2.25rem', letterSpacing: '-0.02em' }}
                >
                  ฿{formatCurrency(stats?.monthRevenue ?? 0)}
                </div>
                <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-white/90 text-xs font-medium border border-white/10">
                  <RiseOutlined /> Live
                </div>
              </div>
              <div className="text-right border-l border-white/10 pl-5">
                <div className="text-white/60 text-xs uppercase tracking-wider font-medium">
                  {t('rooms.title')}
                </div>
                <div
                  className="font-bold text-white mt-2"
                  style={{ fontSize: isMobile ? '1.5rem' : '1.875rem', letterSpacing: '-0.02em' }}
                >
                  {stats?.totalRooms ?? 0}
                </div>
                <div className="text-white/60 text-xs mt-1">ห้อง</div>
              </div>
            </div>
          </div>
        </Col>
      </Row>
    </div>
  )
}
