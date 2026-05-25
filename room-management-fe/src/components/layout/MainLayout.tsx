import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Layout, Drawer, Grid } from 'antd'
import { useUIStore } from '@/store/uiStore'
import Sidebar from './Sidebar'
import Header from './Header'

const { Content } = Layout
const { useBreakpoint } = Grid

export default function MainLayout() {
  const { sidebarCollapsed, setSidebarCollapsed, toggleSidebar } = useUIStore()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const screens = useBreakpoint()
  const isMobile = screens.md === false

  return (
    <Layout
      style={{
        minHeight: '100dvh',
        background: 'transparent',
      }}
    >
      {/* Decorative background accents */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 0,
          background:
            'radial-gradient(1200px 600px at 80% -10%, rgba(98, 114, 241, 0.12) 0%, transparent 60%), radial-gradient(900px 500px at -10% 110%, rgba(167, 139, 250, 0.1) 0%, transparent 60%)',
        }}
      />

      {/* Desktop fixed sidebar */}
      {!isMobile && (
        <Sidebar collapsed={sidebarCollapsed} onCollapse={setSidebarCollapsed} />
      )}

      {/* Mobile drawer sidebar */}
      <Drawer
        placement="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={260}
        styles={{
          body: { padding: 0, background: 'linear-gradient(180deg, #1c1e2e 0%, #111827 100%)' },
          header: { display: 'none' },
          wrapper: { boxShadow: '2px 0 24px rgba(0,0,0,0.2)' },
        }}
        closeIcon={null}
        style={{ zIndex: 200 }}
      >
        <Sidebar
          collapsed={false}
          onCollapse={() => {}}
          inDrawer
          onMenuClick={() => setDrawerOpen(false)}
        />
      </Drawer>

      <Layout
        style={{
          marginLeft: isMobile ? 0 : (sidebarCollapsed ? 80 : 240),
          transition: 'margin-left 0.2s',
          minHeight: '100dvh',
          background: 'transparent',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Header
          collapsed={sidebarCollapsed}
          onToggle={isMobile ? () => setDrawerOpen(true) : toggleSidebar}
        />

        <Content
          style={{
            margin: isMobile ? '14px 10px 0' : '24px 24px 0',
            minHeight: isMobile ? 'calc(100dvh - 64px)' : 'calc(100dvh - 64px - 24px)',
            overflow: 'hidden',
          }}
          className="animate-fade-in"
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}
