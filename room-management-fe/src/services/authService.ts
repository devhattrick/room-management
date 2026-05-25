import api from './api'
import { LoginRequest, LoginResponse } from '@/types'

export const authService = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/login', data)
    return response.data
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout')
  },

  getProfile: async () => {
    const response = await api.get('/auth/me')
    return response.data
  },
}
