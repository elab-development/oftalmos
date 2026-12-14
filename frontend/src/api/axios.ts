import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: {
    Accept: 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('oftalmos_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const url = error.config?.url || ''
    const isAuthRoute = url.includes('/login') || url.includes('/register')

    if (status === 401 && !isAuthRoute) {
      localStorage.removeItem('oftalmos_token')
      localStorage.removeItem('oftalmos_user')
      if (window.location.pathname !== '/prijava') {
        window.location.href = '/prijava'
      }
    }

    return Promise.reject(error)
  }
)

export default api