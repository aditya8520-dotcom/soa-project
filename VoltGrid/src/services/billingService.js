import api from './api'

export const billingService = {
  list: () => api.get('/billings'),
  get: (id) => api.get(`/billings/${id}`),
  create: (data) => api.post('/billings', data),
  update: (id, data) => api.put(`/billings/${id}`, data),
  remove: (id) => api.delete(`/billings/${id}`),
}
