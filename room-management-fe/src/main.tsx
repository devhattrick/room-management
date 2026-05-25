import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ConfigProvider, App as AntApp } from 'antd'
import thTH from 'antd/locale/th_TH'
import enUS from 'antd/locale/en_US'
import dayjs from 'dayjs'
import 'dayjs/locale/th'
import App from './App'
import './i18n'
import './index.css'
import { useUIStore } from './store/uiStore'

dayjs.locale('th')

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30 * 1000,
      refetchOnWindowFocus: false,
    },
  },
})

const themeConfig = {
  token: {
    colorPrimary: '#4a52e4',
    colorSuccess: '#52c41a',
    colorWarning: '#faad14',
    colorError: '#ff4d4f',
    borderRadius: 8,
    fontFamily: "'Inter', 'Noto Sans Thai', sans-serif",
  },
  components: {
    Layout: {
      siderBg: '#1c1e2e',
      triggerBg: '#2a2d42',
    },
    Menu: {
      darkItemBg: '#1c1e2e',
      darkItemSelectedBg: '#4a52e4',
      darkSubMenuItemBg: '#15172a',
    },
  },
}

function Root() {
  const language = useUIStore((s) => s.language)
  return (
    <ConfigProvider locale={language === 'th' ? thTH : enUS} theme={themeConfig}>
      <AntApp>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AntApp>
    </ConfigProvider>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <Root />
    </QueryClientProvider>
  </React.StrictMode>
)
