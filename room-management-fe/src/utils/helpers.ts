import dayjs from 'dayjs'
import { RoomStatus, BookingStatus, RoomType, PaymentMethod, UserRole, FolioItemType } from '@/types'

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('th-TH', {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export const formatDate = (date: string, format = 'DD/MM/YYYY'): string => {
  return dayjs(date).format(format)
}

export const formatDateTime = (date: string): string => {
  return dayjs(date).format('DD/MM/YYYY HH:mm')
}

export const calcNights = (checkIn: string, checkOut: string): number => {
  return dayjs(checkOut).diff(dayjs(checkIn), 'day')
}

export const roomStatusColor: Record<RoomStatus, string> = {
  [RoomStatus.VACANT]:      '#52c41a',
  [RoomStatus.RESERVED]:    '#1677ff',
  [RoomStatus.OCCUPIED]:    '#ff4d4f',
  [RoomStatus.DIRTY]:       '#faad14',
  [RoomStatus.CLEAN]:       '#52c41a',
  [RoomStatus.MAINTENANCE]: '#8c8c8c',
}

export const roomStatusBg: Record<RoomStatus, string> = {
  [RoomStatus.VACANT]:      '#f6ffed',
  [RoomStatus.RESERVED]:    '#e6f4ff',
  [RoomStatus.OCCUPIED]:    '#fff2f0',
  [RoomStatus.DIRTY]:       '#fffbe6',
  [RoomStatus.CLEAN]:       '#f6ffed',
  [RoomStatus.MAINTENANCE]: '#f5f5f5',
}

export const bookingStatusColor: Record<BookingStatus, string> = {
  [BookingStatus.PENDING]:     'orange',
  [BookingStatus.CONFIRMED]:   'blue',
  [BookingStatus.CANCELLED]:   'red',
  [BookingStatus.NO_SHOW]:     'default',
  [BookingStatus.CHECKED_IN]:  'green',
  [BookingStatus.CHECKED_OUT]: 'default',
}

export const roomTypeColor: Record<RoomType, string> = {
  [RoomType.STANDARD]: 'default',
  [RoomType.DELUXE]:   'gold',
  [RoomType.SUITE]:    'purple',
}

export const paymentMethodIcon: Record<PaymentMethod, string> = {
  [PaymentMethod.CASH]:          '💵',
  [PaymentMethod.BANK_TRANSFER]: '🏦',
  [PaymentMethod.CREDIT_CARD]:   '💳',
  [PaymentMethod.PROMPTPAY]:     '📱',
}

export const generateBookingCode = (): string => {
  const date = dayjs().format('YYYYMMDD')
  const random = Math.floor(Math.random() * 9000 + 1000)
  return `BK${date}${random}`
}

export const calcBillSummary = (subtotal: number) => {
  const serviceCharge = subtotal * 0.1
  const vat = (subtotal + serviceCharge) * 0.07
  const total = subtotal + serviceCharge + vat
  return { subtotal, serviceCharge, vat, total }
}

export const rolePermissions: Record<UserRole, string[]> = {
  [UserRole.ADMIN]: ['*'],
  [UserRole.MANAGER]: ['dashboard', 'bookings', 'reports', 'rooms.view', 'billing.refund'],
  [UserRole.FRONT_DESK]: ['bookings', 'frontdesk', 'billing.view'],
  [UserRole.HOUSEKEEPING]: ['housekeeping'],
}

export const canAccess = (userRole: UserRole, permission: string): boolean => {
  const perms = rolePermissions[userRole]
  return perms.includes('*') || perms.includes(permission)
}
