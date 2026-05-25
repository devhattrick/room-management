import { Layout, Avatar, Dropdown, Tag, Space, Button, Badge, Tooltip } from 'antd'
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  LogoutOutlined,
  GlobalOutlined,
  BellOutlined,
} from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/store/authStore'
import { useUIStore } from '@/store/uiStore'
import { UserRole } from '@/types'
import { useNavigate } from 'react-router-dom'
import { App } from 'antd'

const { Header: AntHeader } = Layout

const roleColors: Record<UserRole, string> = {
  [UserRole.ADMIN]:        'red',
  [UserRole.MANAGER]:      'orange',
  [UserRole.FRONT_DESK]:   'blue',
  [UserRole.HOUSEKEEPING]: 'green',
}

interface HeaderProps {
  collapsed: boolean
  onToggle: () => void
}

export default function Header({ collapsed, onToggle }: HeaderProps) {
  const { t, i18n } = useTranslation()
  const { user, logout } = useAuthStore()
  const { language, setLanguage } = useUIStore()
  const navigate = useNavigate()
  const { modal } = App.useApp()

  const handleLogout = () => {
    modal.confirm({
      title: t('auth.logout'),
      content: t('auth.logoutConfirm'),
      okType: 'danger',
      onOk: () => {
        logout()
        navigate('/login')
      },
    })
  }

  const handleLanguageToggle = () => {
    const newLang = language === 'th' ? 'en' : 'th'
    setLanguage(newLang)
    i18n.changeLanguage(newLang)
  }

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: user?.name,
      disabled: true,
    },
    { type: 'divider' as const },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: t('auth.logout'),
      danger: true,
      onClick: handleLogout,
    },
  ]

  return (
    <AntHeader
      style={{
        padding: '0 20px',
        background: 'rgba(255, 255, 255, 0.85)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: '0 1px 0 rgba(17, 24, 39, 0.04), 0 4px 16px rgba(17, 24, 39, 0.04)',
        position: 'sticky',
        top: 0,
        zIndex: 99,
        borderBottom: '1px solid rgba(229, 231, 235, 0.6)',
      }}
    >
      {/* Left: Sidebar toggle */}
      <Button
        type="text"
        icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
        onClick={onToggle}
        style={{
          fontSize: 17,
          width: 40,
          height: 40,
          color: '#4b5563',
          borderRadius: 10,
        }}
      />

      {/* Right: Notifications + Language + User */}
      <Space size={6}>
        <Tooltip title={t('common.notifications', { defaultValue: 'Notifications' })}>
          <Badge count={0} size="small" offset={[-4, 4]} dot>
            <Button
              type="text"
              icon={<BellOutlined />}
              style={{
                fontSize: 16,
                width: 40,
                height: 40,
                color: '#4b5563',
                borderRadius: 10,
              }}
            />
          </Badge>
        </Tooltip>

        <Button
          type="text"
          icon={<GlobalOutlined />}
          onClick={handleLanguageToggle}
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: '#4b5563',
            height: 40,
            borderRadius: 10,
            padding: '0 12px',
          }}
        >
          {language === 'th' ? 'EN' : 'TH'}
        </Button>

        <div className="hidden sm:block h-6 w-px bg-gray-200 mx-1" />

        <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
          <Space
            className="cursor-pointer transition-all"
            style={{
              padding: '4px 10px 4px 4px',
              borderRadius: 12,
              background: 'transparent',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = 'rgba(243, 244, 246, 0.8)'
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = 'transparent'
            }}
          >
            <Avatar
              size={36}
              style={{
                background: 'linear-gradient(135deg, #6272f1 0%, #4a52e4 100%)',
                cursor: 'pointer',
                boxShadow: '0 4px 10px rgba(74, 82, 228, 0.3)',
                border: '2px solid rgba(255,255,255,0.9)',
              }}
              icon={<UserOutlined />}
            />
            <div className="hidden sm:flex flex-col leading-tight">
              <span className="text-sm font-semibold text-gray-800">{user?.name}</span>
              {user?.role && (
                <Tag
                  color={roleColors[user.role]}
                  style={{
                    margin: 0,
                    fontSize: 10,
                    lineHeight: '16px',
                    padding: '0 8px',
                    borderRadius: 999,
                    marginTop: 2,
                    width: 'fit-content',
                  }}
                >
                  {t(`users.roles.${user.role}`)}
                </Tag>
              )}
            </div>
          </Space>
        </Dropdown>
      </Space>
    </AntHeader>
  )
}
