import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor - fügt Token hinzu
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor - behandelt Fehler
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status
    const data = error.response?.data
    const requestUrl = error.config?.url || ''
    const storedToken = localStorage.getItem('token')
    const isAuthRequest =
      requestUrl.includes('/auth/login.php') || requestUrl.includes('/auth/register.php')
    const message =
      data?.message ||
      data?.error ||
      (typeof data === 'string' ? data : null) ||
      error.message ||
      'Request failed'

    if (status === 401 && storedToken && !isAuthRequest) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    const err = new Error(message)
    err.status = status
    err.data = data
    return Promise.reject(err)
  }
)

export const authAPI = {
  login: (username, password) =>
    api.post('/auth/login.php', { username, password }),
  register: (username, password) =>
    api.post('/auth/register.php', { username, password }),
  getMe: () => api.get('/auth/me.php'),
}

export const reservationsAPI = {
  getAll: () => api.get('/reservations/index.php'),
  getById: (id) => api.get(`/reservations/detail.php?id=${id}`),
  create: (data) => api.post('/reservations/index.php', data),
  update: (id, data) => api.put(`/reservations/detail.php?id=${id}`, data),
  delete: (id) => api.delete(`/reservations/detail.php?id=${id}`),
}

export const roomsAPI = {
  getAll: (checkIn, checkOut) => {
    const params = checkIn && checkOut ? `?check_in=${checkIn}&check_out=${checkOut}` : ''
    return api.get(`/rooms/index.php${params}`)
  },
}

export const usersAPI = {
  getAll: () => api.get('/users/index.php'),
}

export const newsAPI = {
  getAll: () => api.get('/news/index.php'),
  create: (data) => api.post('/news/index.php', data),
  update: (id, data) => api.put(`/news/index.php?id=${id}`, data),
  delete: (id) => api.delete(`/news/index.php?id=${id}`),
}

export default api
