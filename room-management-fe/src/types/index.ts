// ============================================================
// Enums
// ============================================================
export enum RoomStatus {
  VACANT = 'VACANT',
  RESERVED = 'RESERVED',
  OCCUPIED = 'OCCUPIED',
  DIRTY = 'DIRTY',
  CLEAN = 'CLEAN',
  MAINTENANCE = 'MAINTENANCE',
}

export enum RoomType {
  STANDARD = 'STANDARD',
  DELUXE = 'DELUXE',
  SUITE = 'SUITE',
}

export enum BookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  NO_SHOW = 'NO_SHOW',
  CHECKED_IN = 'CHECKED_IN',
  CHECKED_OUT = 'CHECKED_OUT',
}

export enum FolioStatus {
  OPEN = 'OPEN',
  CLOSED = 'CLOSED',
}

export enum FolioItemType {
  ROOM = 'ROOM',
  FOOD = 'FOOD',
  MINIBAR = 'MINIBAR',
  LAUNDRY = 'LAUNDRY',
  SERVICE = 'SERVICE',
  OTHER = 'OTHER',
}

export enum PaymentMethod {
  CASH = 'CASH',
  BANK_TRANSFER = 'BANK_TRANSFER',
  CREDIT_CARD = 'CREDIT_CARD',
  PROMPTPAY = 'PROMPTPAY',
}

export enum UserRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  FRONT_DESK = 'FRONT_DESK',
  HOUSEKEEPING = 'HOUSEKEEPING',
}

// ============================================================
// Entities
// ============================================================
export interface Room {
  id: number
  roomNumber: string
  roomType: RoomType
  pricePerNight: number
  weekendPrice?: number
  status: RoomStatus
  description?: string
  maxGuests: number
  floor?: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface Booking {
  id: number
  bookingCode: string
  customerName: string
  customerPhone: string
  customerEmail?: string
  idCardNumber?: string
  guestCount: number
  checkInDate: string
  checkOutDate: string
  roomId: number
  room?: Room
  status: BookingStatus
  totalAmount: number
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface Folio {
  id: number
  bookingId: number
  booking?: Booking
  status: FolioStatus
  totalAmount: number
  items: FolioItem[]
  payments: Payment[]
  createdAt: string
  updatedAt: string
}

export interface FolioItem {
  id: number
  folioId: number
  type: FolioItemType
  description: string
  quantity: number
  unitPrice: number
  amount: number
  createdAt: string
}

export interface Payment {
  id: number
  folioId: number
  amount: number
  paymentMethod: PaymentMethod
  referenceNumber?: string
  notes?: string
  paidAt: string
}

export interface User {
  id: number
  name: string
  username: string
  email?: string
  role: UserRole
  isActive: boolean
  createdAt: string
}

// ============================================================
// API Response Types
// ============================================================
export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  errors?: string[]
}

export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  size: number
  number: number
}

// ============================================================
// Dashboard Types
// ============================================================
export interface DashboardStats {
  occupancyRate: number
  totalRooms: number
  occupiedRooms: number
  vacantRooms: number
  reservedRooms: number
  dirtyRooms: number
  maintenanceRooms: number
  todayRevenue: number
  monthRevenue: number
  todayCheckIns: number
  todayCheckOuts: number
}

export interface RevenueData {
  date: string
  revenue: number
  bookings: number
}

export interface PaymentBreakdown {
  method: PaymentMethod
  amount: number
  count: number
}

// ============================================================
// Auth Types
// ============================================================
export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  user: User
}

// ============================================================
// Form Types
// ============================================================
export interface RoomFormData {
  roomNumber: string
  roomType: RoomType
  pricePerNight: number
  weekendPrice?: number
  maxGuests: number
  floor?: number
  description?: string
}

export interface BookingFormData {
  customerName: string
  customerPhone: string
  customerEmail?: string
  idCardNumber?: string
  guestCount: number
  checkInDate: string
  checkOutDate: string
  roomId?: number
  roomType?: RoomType
  notes?: string
}

export interface WalkInFormData {
  customerName: string
  customerPhone: string
  customerEmail?: string
  idCardNumber?: string
  guestCount: number
  checkOutDate: string
  roomId: number
  notes?: string
}

export interface CheckInFormData {
  bookingId?: number
  idCardNumber?: string
  roomId: number
  notes?: string
}

export interface AddChargeFormData {
  type: FolioItemType
  description: string
  quantity: number
  unitPrice: number
}

export interface PaymentFormData {
  amount: number
  paymentMethod: PaymentMethod
  referenceNumber?: string
  notes?: string
}

export interface UserFormData {
  name: string
  username: string
  email?: string
  password?: string
  role: UserRole
}
