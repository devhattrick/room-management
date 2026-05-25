import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Row, Col, Card, Table, Statistic, Typography, Select, Grid } from 'antd'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useTranslation } from 'react-i18next'
import { dashboardService } from '@/services/dashboardService'
import { formatCurrency, formatDate } from '@/utils/helpers'

const { Title } = Typography
const { useBreakpoint } = Grid

export default function ReportsPage() {
  const { t } = useTranslation()
  const [days, setDays] = useState(30)
  const screens = useBreakpoint()
  const isMobile = !screens.sm

  const { data: revenueData = [] } = useQuery({
    queryKey: ['revenue-report', days],
    queryFn: () => dashboardService.getRevenueData(days),
  })

  const { data: paymentBreakdown = [] } = useQuery({
    queryKey: ['payment-breakdown'],
    queryFn: () => dashboardService.getPaymentBreakdown(),
  })

  const { data: stats } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: dashboardService.getStats,
  })

  const totalRevenue = revenueData.reduce((sum, d) => sum + d.revenue, 0)
  const totalBookings = revenueData.reduce((sum, d) => sum + d.bookings, 0)
  const chartHeight = isMobile ? 200 : 300

  return (
    <div className="pb-6">
      <div className="page-header">
        <Title level={4} style={{ margin: 0 }}>{t('reports.title')}</Title>
        <Select
          value={days}
          onChange={setDays}
          options={[
            { value: 7, label: '7 วัน' },
            { value: 30, label: '30 วัน' },
            { value: 90, label: '90 วัน' },
          ]}
          style={{ width: 110 }}
        />
      </div>

      {/* Summary */}
      <Row gutter={[12, 12]} className="mb-6">
        <Col xs={24} sm={8}>
          <Card bordered={false} className="shadow-card">
            <Statistic
              title="รายได้รวม"
              value={totalRevenue}
              formatter={(v) => `฿${formatCurrency(Number(v))}`}
              valueStyle={{ color: '#4a52e4', fontWeight: 700, fontSize: isMobile ? 18 : undefined }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={8}>
          <Card bordered={false} className="shadow-card">
            <Statistic
              title="จำนวนการจอง"
              value={totalBookings}
              suffix="ครั้ง"
              valueStyle={{ color: '#52c41a', fontWeight: 700 }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={8}>
          <Card bordered={false} className="shadow-card">
            <Statistic
              title="อัตราการเข้าพัก"
              value={stats?.occupancyRate ?? 0}
              suffix="%"
              valueStyle={{ color: '#1677ff', fontWeight: 700 }}
            />
          </Card>
        </Col>
      </Row>

      {/* Revenue Chart */}
      <Card title={t('reports.dailyRevenue')} bordered={false} className="shadow-card mb-4">
        <ResponsiveContainer width="100%" height={chartHeight}>
          <BarChart data={revenueData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="date"
              tickFormatter={(v) => formatDate(v, 'DD/MM')}
              tick={{ fontSize: 10 }}
              interval={isMobile ? 'preserveStartEnd' : undefined}
            />
            <YAxis
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
              tick={{ fontSize: 10 }}
              width={isMobile ? 32 : 40}
            />
            <Tooltip
              formatter={(val, name) => [
                name === 'revenue' ? `฿${formatCurrency(Number(val))}` : val,
                name === 'revenue' ? 'รายได้' : 'การจอง',
              ]}
              labelFormatter={(l) => formatDate(l, 'DD/MM/YYYY')}
            />
            {!isMobile && (
              <Legend formatter={(v) => v === 'revenue' ? 'รายได้ (บาท)' : 'จำนวนการจอง'} />
            )}
            <Bar dataKey="revenue" fill="#4a52e4" radius={[4, 4, 0, 0]} />
            <Bar dataKey="bookings" fill="#52c41a" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Payment Breakdown */}
      <Card title={t('reports.paymentBreakdown')} bordered={false} className="shadow-card">
        <Table
          rowKey="method"
          dataSource={paymentBreakdown}
          pagination={false}
          size={isMobile ? 'small' : 'middle'}
          columns={[
            {
              title: t('billing.paymentMethod'),
              dataIndex: 'method',
              render: (v: string) => t(`billing.methods.${v}`),
            },
            {
              title: 'จำนวนรายการ',
              dataIndex: 'count',
              responsive: ['sm' as const],
              render: (v: number) => `${v} รายการ`,
            },
            {
              title: 'ยอดรวม',
              dataIndex: 'amount',
              render: (v: number) => <span className="font-semibold">฿{formatCurrency(v)}</span>,
            },
          ]}
        />
      </Card>
    </div>
  )
}
