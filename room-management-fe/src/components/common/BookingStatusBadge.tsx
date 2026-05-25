import { useTranslation } from 'react-i18next'
import { BookingStatus } from '@/types'

interface StatusStyle {
  bg: string
  color: string
  dot: string
}

const statusStyles: Record<BookingStatus, StatusStyle> = {
  [BookingStatus.PENDING]: {
    bg: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
    color: '#b45309',
    dot: '#f59e0b',
  },
  [BookingStatus.CONFIRMED]: {
    bg: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
    color: '#1e40af',
    dot: '#3b82f6',
  },
  [BookingStatus.CANCELLED]: {
    bg: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
    color: '#b91c1c',
    dot: '#ef4444',
  },
  [BookingStatus.NO_SHOW]: {
    bg: 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)',
    color: '#4b5563',
    dot: '#9ca3af',
  },
  [BookingStatus.CHECKED_IN]: {
    bg: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
    color: '#047857',
    dot: '#10b981',
  },
  [BookingStatus.CHECKED_OUT]: {
    bg: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
    color: '#6d28d9',
    dot: '#8b5cf6',
  },
}

interface Props {
  status: BookingStatus
}

export default function BookingStatusBadge({ status }: Props) {
  const { t } = useTranslation()
  const style = statusStyles[status]

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '3px 10px 3px 8px',
        borderRadius: 999,
        background: style.bg,
        color: style.color,
        fontSize: 12,
        fontWeight: 600,
        border: `1px solid ${style.dot}33`,
        lineHeight: 1.5,
        whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: style.dot,
          boxShadow: `0 0 0 3px ${style.dot}22`,
          flexShrink: 0,
        }}
      />
      {t(`bookings.statuses.${status}`)}
    </span>
  )
}
