import { Link, useLocation } from 'react-router-dom'
import { Layout, Menu } from 'antd'
import {
  DashboardOutlined,
  HomeOutlined,
  UserOutlined,
  TeamOutlined,
  DollarOutlined,
  BarChartOutlined,
  ToolOutlined,
  ScheduleOutlined,
} from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/store/authStore'
import { UserRole } from '@/types'

const { Sider } = Layout

interface SidebarProps {
  collapsed: boolean
  onCollapse: (val: boolean) => void
  inDrawer?: boolean
  onMenuClick?: () => void
}

export default function Sidebar({ collapsed, onCollapse, inDrawer, onMenuClick }: SidebarProps) {
  const { t } = useTranslation()
  const location = useLocation()
  const { user } = useAuthStore()
  const role = user?.role

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: <Link to="/dashboard">{t('menu.dashboard')}</Link>,
      roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.FRONT_DESK, UserRole.HOUSEKEEPING],
    },
    {
      key: '/rooms',
      icon: <HomeOutlined />,
      label: <Link to="/rooms">{t('menu.rooms')}</Link>,
      roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.FRONT_DESK],
    },
    {
      key: 'bookings-group',
      icon: <ScheduleOutlined />,
      label: t('menu.bookings'),
      roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.FRONT_DESK],
      children: [
        {
          key: '/bookings',
          label: <Link to="/bookings">{t('menu.bookings')}</Link>,
        },
        {
          key: '/calendar',
          label: <Link to="/calendar">{t('menu.calendar')}</Link>,
        },
      ],
    },
    {
      key: '/frontdesk',
      icon: <TeamOutlined />,
      label: <Link to="/frontdesk">{t('menu.frontdesk')}</Link>,
      roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.FRONT_DESK],
    },
    {
      key: '/housekeeping',
      icon: <ToolOutlined />,
      label: <Link to="/housekeeping">{t('menu.housekeeping')}</Link>,
      roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.HOUSEKEEPING],
    },
    {
      key: '/billing',
      icon: <DollarOutlined />,
      label: <Link to="/billing">{t('menu.billing')}</Link>,
      roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.FRONT_DESK],
    },
    {
      key: '/reports',
      icon: <BarChartOutlined />,
      label: <Link to="/reports">{t('menu.reports')}</Link>,
      roles: [UserRole.ADMIN, UserRole.MANAGER],
    },
    {
      key: '/users',
      icon: <UserOutlined />,
      label: <Link to="/users">{t('menu.users')}</Link>,
      roles: [UserRole.ADMIN],
    },
  ]

  const filteredItems = menuItems
    .filter((item) => !item.roles || (role && item.roles.includes(role)))
    .map(({ roles, ...rest }) => rest)

  const selectedKeys = [location.pathname]
  const openKeys = menuItems
    .filter((item) => item.children?.some((child) => child.key === location.pathname))
    .map((item) => item.key)

  const showCompact = collapsed && !inDrawer

  const logo = (
    <div
      className="flex items-center py-5 px-4 border-b border-white/10"
      style={{ justifyContent: showCompact ? 'center' : 'flex-start' }}
    >
      {showCompact ? (
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg"
          style={{
            background: 'linear-gradient(135deg, #6272f1 0%, #4a52e4 60%, #3d42ca 100%)',
            boxShadow: '0 8px 20px rgba(74, 82, 228, 0.4)',
          }}
        >
          <HomeOutlined className="text-white text-lg" />
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg"
            style={{
              background: 'linear-gradient(135deg, #6272f1 0%, #4a52e4 60%, #3d42ca 100%)',
              boxShadow: '0 8px 20px rgba(74, 82, 228, 0.4)',
            }}
          >
            <HomeOutlined className="text-white text-lg" />
          </div>
          <div>
            <div
              className="font-bold text-[15px] leading-tight"
              style={{
                background: 'linear-gradient(135deg, #ffffff 0%, #c7d2fe 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Room Manager
            </div>
            <div className="text-white/55 text-[11px] leading-tight mt-0.5 tracking-wider uppercase">
              Hotel Suite
            </div>
          </div>
        </div>
      )}
    </div>
  )

  const menu = (
    <Menu
      theme="dark"
      mode="inline"
      selectedKeys={selectedKeys}
      defaultOpenKeys={openKeys}
      items={filteredItems}
      onClick={onMenuClick}
      style={{ borderRight: 0, paddingTop: 10, paddingInline: 8, background: 'transparent' }}
    />
  )

  const sidebarBg = 'linear-gradient(180deg, #1c1e2e 0%, #111827 100%)'

  const footer = !showCompact && (
    <div className="mt-auto px-4 py-4 border-t border-white/10">
      <div
        className="rounded-xl p-3"
        style={{
          background: 'linear-gradient(135deg, rgba(98, 114, 241, 0.18) 0%, rgba(74, 82, 228, 0.08) 100%)',
          border: '1px solid rgba(165, 187, 252, 0.18)',
        }}
      >
        <div className="text-[11px] text-white/60 uppercase tracking-wider font-medium">
          System
        </div>
        <div className="text-sm text-white/90 font-semibold mt-0.5">
          Room Management v1.0
        </div>
      </div>
    </div>
  )

  if (inDrawer) {
    return (
      <div
        style={{
          background: sidebarBg,
          height: '100%',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {logo}
        <div style={{ flex: 1, overflowY: 'auto' }}>{menu}</div>
        {footer}
      </div>
    )
  }

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      onCollapse={onCollapse}
      width={240}
      style={{
        overflow: 'auto',
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        zIndex: 100,
        background: sidebarBg,
        boxShadow: '2px 0 16px rgba(0, 0, 0, 0.08)',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        {logo}
        <div style={{ flex: 1, overflowY: 'auto' }}>{menu}</div>
        {footer}
      </div>
    </Sider>
  )
}
