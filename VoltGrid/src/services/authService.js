import api from './api'

/**
 * Register a new user via API Gateway -> UserService
 * POST http://localhost:8080/users
 */
export const registerUser = async (name, email, password) => {
  const response = await api.post('/users', {
    name,
    email,
    password,
    role: 'USER',
  })
  return response.data
}

/**
 * Authenticate user credentials via API Gateway -> UserService
 * POST http://localhost:8080/auth/login
 */
export const loginUser = async (email, password) => {
  const response = await api.post('/auth/login', {
    email,
    password,
  })
  return response.data
}

/**
 * Clear local session authentication details
 */
export const logoutUser = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('email')
  localStorage.removeItem('role')
}

export default api
