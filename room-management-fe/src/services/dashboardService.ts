import api from './api'
import { DashboardStats, RevenueData, PaymentBreakdown } from '@/types'

export const dashboardService = {
  getStats: async (): Promise<DashboardStats> => {
    const response = await api.get('/dashboard/stats')
    return response.data
  },

  getRevenueData: async (days = 30): Promise<RevenueData[]> => {
    const response = await api.get('/dashboard/revenue', { params: { days } })
    return response.data
  },

  getPaymentBreakdown: async (month?: string): Promise<PaymentBreakdown[]> => {
    const response = await api.get('/dashboard/payment-breakdown', { params: { month } })
    return response.data
  },
}
