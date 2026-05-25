import { useState } from 'react'
import { Form, Input, Button, Typography, App } from 'antd'
import { UserOutlined, LockOutlined, GlobalOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/store/authStore'
import { useUIStore } from '@/store/uiStore'
import { authService } from '@/services/authService'
import { LoginRequest } from '@/types'

const { Title, Text } = Typography

export default function LoginPage() {
  const { t, i18n } = useTranslation()
  const { setAuth } = useAuthStore()
  const { language, setLanguage } = useUIStore()
  const [loading, setLoading] = useState(false)
  const { message } = App.useApp()

  const handleSubmit = async (values: LoginRequest) => {
    setLoading(true)
    try {
      const res = await authService.login(values)
      setAuth(res.user, res.token)
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const toggleLang = () => {
    const newLang = language === 'th' ? 'en' : 'th'
    setLanguage(newLang)
    i18n.changeLanguage(newLang)
  }

  return (
    <div
      className="flex items-center justify-center relative overflow-hidden"
      style={{
        minHeight: '100dvh',
        backgroundImage: 'url(/login-bg.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center 35%',
        backgroundRepeat: 'no-repeat',
        paddingTop: 'max(env(safe-area-inset-top), 16px)',
        paddingBottom: 'max(env(safe-area-inset-bottom), 16px)',
        paddingLeft: 'env(safe-area-inset-left)',
        paddingRight: 'env(safe-area-inset-right)',
      }}
    >
      {/* Gradient overlay for readability + mood */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(135deg, rgba(17, 24, 39, 0.72) 0%, rgba(30, 27, 75, 0.65) 45%, rgba(74, 82, 228, 0.55) 100%)',
          backdropFilter: 'blur(3px)',
          WebkitBackdropFilter: 'blur(3px)',
        }}
      />

      {/* Decorative glow blobs */}
      <div
        aria-hidden
        className="absolute rounded-full"
        style={{
          width: 420,
          height: 420,
          top: '-120px',
          right: '-120px',
          background:
            'radial-gradient(circle, rgba(98, 114, 241, 0.55) 0%, transparent 70%)',
          filter: 'blur(20px)',
        }}
      />
      <div
        aria-hidden
        className="absolute rounded-full"
        style={{
          width: 380,
          height: 380,
          bottom: '-100px',
          left: '-100px',
          background:
            'radial-gradient(circle, rgba(236, 72, 153, 0.35) 0%, transparent 70%)',
          filter: 'blur(20px)',
        }}
      />

      {/* Language toggle — safe-area aware */}
      <Button
        type="text"
        icon={<GlobalOutlined />}
        onClick={toggleLang}
        className="absolute right-4 z-20"
        style={{
          top: 'max(env(safe-area-inset-top), 16px)',
          color: 'rgba(255,255,255,0.92)',
          background: 'rgba(255,255,255,0.1)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.2)',
          height: 40,
          minWidth: 60,
          borderRadius: 999,
          fontWeight: 600,
        }}
      >
        {language === 'th' ? 'EN' : 'TH'}
      </Button>

      <div className="w-full relative z-10 px-4 sm:px-6 animate-fade-in-up" style={{ maxWidth: 460 }}>
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <div
            className="inline-flex items-center justify-center rounded-2xl mb-4 border"
            style={{
              width: 72,
              height: 72,
              background: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.08) 100%)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              borderColor: 'rgba(255,255,255,0.25)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
            }}
          >
            <span className="text-3xl sm:text-4xl">🏨</span>
          </div>
          <Title
            level={2}
            style={{
              color: 'white',
              margin: 0,
              fontWeight: 700,
              fontSize: 'clamp(22px, 5vw, 30px)',
              lineHeight: 1.2,
              letterSpacing: '-0.02em',
            }}
          >
            {t('auth.loginTitle')}
          </Title>
          <Text
            style={{
              color: 'rgba(255,255,255,0.8)',
              fontSize: 'clamp(13px, 3.5vw, 15px)',
              marginTop: 8,
              display: 'block',
            }}
          >
            {t('auth.loginSubtitle')}
          </Text>
        </div>

        {/* Login Card — Glassmorphism */}
        <div
          style={{
            borderRadius: 24,
            background: 'rgba(255,255,255,0.96)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            boxShadow: '0 24px 64px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.1) inset',
            padding: 'clamp(24px, 6vw, 36px)',
            border: '1px solid rgba(255,255,255,0.5)',
          }}
        >
          <Form
            layout="vertical"
            onFinish={handleSubmit}
            size="large"
            autoComplete="off"
          >
            <Form.Item
              name="username"
              label={<span style={{ fontWeight: 600, color: '#374151' }}>{t('auth.username')}</span>}
              rules={[{ required: true, message: t('validation.required') }]}
            >
              <Input
                prefix={<UserOutlined className="text-gray-400" />}
                placeholder={t('auth.username')}
                style={{ touchAction: 'manipulation', height: 46 }}
              />
            </Form.Item>

            <Form.Item
              name="password"
              label={<span style={{ fontWeight: 600, color: '#374151' }}>{t('auth.password')}</span>}
              rules={[{ required: true, message: t('validation.required') }]}
            >
              <Input.Password
                prefix={<LockOutlined className="text-gray-400" />}
                placeholder={t('auth.password')}
                style={{ touchAction: 'manipulation', height: 46 }}
              />
            </Form.Item>

            <Form.Item style={{ marginBottom: 0, marginTop: 16 }}>
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={loading}
                style={{
                  height: 52,
                  fontSize: 16,
                  fontWeight: 700,
                  borderRadius: 12,
                  letterSpacing: '0.02em',
                }}
              >
                {t('auth.loginButton')}
              </Button>
            </Form.Item>
          </Form>

          <div className="flex items-center gap-2 my-5">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400 uppercase tracking-wider font-medium">Demo</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <div className="text-center text-xs text-gray-500">
            <span
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full"
              style={{
                background: 'rgba(74, 82, 228, 0.08)',
                border: '1px solid rgba(74, 82, 228, 0.15)',
                color: '#4a52e4',
                fontWeight: 500,
              }}
            >
              <span>admin</span>
              <span className="opacity-50">/</span>
              <span>admin123</span>
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6">
          <Text style={{ color: 'rgba(255,255,255,0.65)', fontSize: 12 }}>
            © {new Date().getFullYear()} Room Management · Hotel Suite
          </Text>
        </div>
      </div>
    </div>
  )
}
