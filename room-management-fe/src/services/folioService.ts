import api from './api'
import { Folio, AddChargeFormData, PaymentFormData } from '@/types'

export const folioService = {
  getByBookingId: async (bookingId: number): Promise<Folio> => {
    const response = await api.get(`/folios/booking/${bookingId}`)
    return response.data
  },

  getById: async (id: number): Promise<Folio> => {
    const response = await api.get(`/folios/${id}`)
    return response.data
  },

  addCharge: async (folioId: number, data: AddChargeFormData) => {
    const response = await api.post(`/folios/${folioId}/items`, data)
    return response.data
  },

  removeCharge: async (folioId: number, itemId: number) => {
    const response = await api.delete(`/folios/${folioId}/items/${itemId}`)
    return response.data
  },

  addPayment: async (folioId: number, data: PaymentFormData) => {
    const response = await api.post(`/folios/${folioId}/payments`, data)
    return response.data
  },

  close: async (id: number) => {
    const response = await api.patch(`/folios/${id}/close`)
    return response.data
  },

  generateReceipt: async (id: number): Promise<Blob> => {
    const response = await api.get(`/folios/${id}/receipt`, { responseType: 'blob' })
    return response.data
  },
}
