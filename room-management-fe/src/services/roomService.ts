import api from './api'
import { Room, RoomFormData, RoomStatus, RoomType } from '@/types'

export const roomService = {
  getAll: async (params?: { status?: RoomStatus; type?: RoomType; isActive?: boolean }): Promise<Room[]> => {
    const response = await api.get('/rooms', { params })
    return response.data
  },

  getById: async (id: number): Promise<Room> => {
    const response = await api.get(`/rooms/${id}`)
    return response.data
  },

  create: async (data: RoomFormData): Promise<Room> => {
    const response = await api.post('/rooms', data)
    return response.data
  },

  update: async (id: number, data: Partial<RoomFormData>): Promise<Room> => {
    const response = await api.put(`/rooms/${id}`, data)
    return response.data
  },

  updateStatus: async (id: number, status: RoomStatus): Promise<Room> => {
    const response = await api.patch(`/rooms/${id}/status`, { status })
    return response.data
  },

  toggleActive: async (id: number): Promise<Room> => {
    const response = await api.patch(`/rooms/${id}/toggle-active`)
    return response.data
  },

  getAvailable: async (checkIn: string, checkOut: string, type?: RoomType): Promise<Room[]> => {
    const response = await api.get('/rooms/available', { params: { checkIn, checkOut, type } })
    return response.data
  },
}
