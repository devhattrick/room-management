import api from './api'
import { Booking, BookingFormData, BookingStatus, PageResponse, WalkInFormData } from '@/types'

export const bookingService = {
  getAll: async (params?: {
    status?: BookingStatus
    checkInDate?: string
    checkOutDate?: string
    search?: string
    page?: number
    size?: number
  }): Promise<PageResponse<Booking>> => {
    const response = await api.get('/bookings', { params })
    return response.data
  },

  getById: async (id: number): Promise<Booking> => {
    const response = await api.get(`/bookings/${id}`)
    return response.data
  },

  getByCode: async (code: string): Promise<Booking> => {
    const response = await api.get(`/bookings/code/${code}`)
    return response.data
  },

  create: async (data: BookingFormData): Promise<Booking> => {
    const response = await api.post('/bookings', data)
    return response.data
  },

  update: async (id: number, data: Partial<BookingFormData>): Promise<Booking> => {
    const response = await api.put(`/bookings/${id}`, data)
    return response.data
  },

  updateStatus: async (id: number, status: BookingStatus): Promise<Booking> => {
    const response = await api.patch(`/bookings/${id}/status`, { status })
    return response.data
  },

  checkIn: async (id: number, roomId: number): Promise<Booking> => {
    const response = await api.post(`/bookings/${id}/check-in`, { roomId })
    return response.data
  },

  checkOut: async (id: number): Promise<Booking> => {
    const response = await api.post(`/bookings/${id}/check-out`)
    return response.data
  },

  walkIn: async (data: WalkInFormData): Promise<Booking> => {
    const response = await api.post('/bookings/walk-in', data)
    return response.data
  },

  getTodayCheckIns: async (): Promise<Booking[]> => {
    const response = await api.get('/bookings/today-check-ins')
    return response.data
  },

  getTodayCheckOuts: async (): Promise<Booking[]> => {
    const response = await api.get('/bookings/today-check-outs')
    return response.data
  },

  getCalendarBookings: async (start: string, end: string): Promise<Booking[]> => {
    const response = await api.get('/bookings/calendar', { params: { start, end } })
    return response.data
  },
}
