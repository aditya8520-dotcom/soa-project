import api from './api'

export const userService = {
  list: () => api.get('/users'),
  get: (id) => api.get(`/users/${id}`),
  remove: (id) => api.delete(`/users/${id}`),
}
