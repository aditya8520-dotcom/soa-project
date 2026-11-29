import api from './api'

export const trafficService = {
  list: () => api.get('/traffic'),
  get: (id) => api.get(`/traffic/${id}`),
  byStation: (stationId) => api.get(`/traffic/station/${stationId}`),
  create: (data) => api.post('/traffic', data),
  update: (id, data) => api.put(`/traffic/${id}`, data),
  remove: (id) => api.delete(`/traffic/${id}`),
}
