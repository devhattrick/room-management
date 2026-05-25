import api from './api'
import { User, UserFormData, UserRole } from '@/types'

export const userService = {
  getAll: async (params?: { role?: UserRole; isActive?: boolean }): Promise<User[]> => {
    const response = await api.get('/users', { params })
    return response.data
  },

  getById: async (id: number): Promise<User> => {
    const response = await api.get(`/users/${id}`)
    return response.data
  },

  create: async (data: UserFormData): Promise<User> => {
    const response = await api.post('/users', data)
    return response.data
  },

  update: async (id: number, data: Partial<UserFormData>): Promise<User> => {
    const response = await api.put(`/users/${id}`, data)
    return response.data
  },

  toggleActive: async (id: number): Promise<User> => {
    const response = await api.patch(`/users/${id}/toggle-active`)
    return response.data
  },

  changePassword: async (id: number, oldPassword: string, newPassword: string): Promise<void> => {
    await api.patch(`/users/${id}/password`, { oldPassword, newPassword })
  },
}
