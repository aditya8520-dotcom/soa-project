import api from './api'

export const energyService = {
  list: () => api.get('/energy'),
  get: (id) => api.get(`/energy/${id}`),
  byStation: (stationId) => api.get(`/energy/station/${stationId}`),
  create: (data) => api.post('/energy', data),
  update: (id, data) => api.put(`/energy/${id}`, data),
  remove: (id) => api.delete(`/energy/${id}`),
}
