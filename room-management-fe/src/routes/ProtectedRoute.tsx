import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { UserRole } from '@/types'
import { Result, Button } from 'antd'
import { useTranslation } from 'react-i18next'

interface ProtectedRouteProps {
  roles?: UserRole[]
  children?: React.ReactNode
}

export default function ProtectedRoute({ roles, children }: ProtectedRouteProps) {
  const { t } = useTranslation()
  const { isAuthenticated, user } = useAuthStore()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (roles && user && !roles.includes(user.role)) {
    return (
      <Result
        status="403"
        title="403"
        subTitle={t('auth.unauthorized')}
        extra={
          <Button type="primary" onClick={() => window.history.back()}>
            {t('common.back')}
          </Button>
        }
      />
    )
  }

  return children ? <>{children}</> : <Outlet />
}
