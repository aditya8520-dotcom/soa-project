import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
})

// Attach JWT token automatically to every request if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor: handle 401/403 and errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url?.includes('/auth/login')

    // If 401 occurs on a protected resource (not login attempt), session has expired
    if (error.response?.status === 401 && !isLoginRequest) {
      localStorage.removeItem('token')
      localStorage.removeItem('email')
      localStorage.removeItem('role')
      window.dispatchEvent(new Event('voltgrid:unauthorized'))
    }
    return Promise.reject(error)
  }
)

/**
 * Extract user-friendly error message from Axios errors
 */
export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (!error) return fallback

  // Login credential error
  if (error.response?.status === 401 && error.config?.url?.includes('/auth/login')) {
    return 'Invalid email or password. Please verify your credentials.'
  }

  // Duplicate registration error
  if (error.response?.status === 409) {
    return error.response?.data?.message || 'This email is already registered. Please sign in instead.'
  }

  // 403 on registration (Spring Security default when unauthenticated error occurs)
  if (error.response?.status === 403) {
    if (error.config?.url?.includes('/users') && error.config?.method?.toLowerCase() === 'post') {
      return 'This email is already registered. Please sign in instead.'
    }
    return 'Access denied. You do not have permission to perform this action.'
  }

  // Network / Gateway offline
  if (error.code === 'ERR_NETWORK' || !error.response) {
    return 'Unable to reach API Gateway. Please ensure backend services and API Gateway (port 8080) are running.'
  }

  // Spring Boot standard response error fields
  if (error.response?.data?.message) {
    return error.response.data.message
  }
  if (typeof error.response?.data === 'string' && error.response.data.trim()) {
    return error.response.data
  }

  return error.message || fallback
}

export default api
