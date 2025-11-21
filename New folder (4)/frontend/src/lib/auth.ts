import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

export interface User {
  id: string
  email: string
  username: string
  role: 'user' | 'admin'
  emailVerified?: boolean
}

export const authService = {
  // Get token from localStorage
  getToken: (): string | null => {
    if (typeof window === 'undefined') return null
    return localStorage.getItem('token')
  },

  // Set token in localStorage
  setToken: (token: string): void => {
    if (typeof window === 'undefined') return
    localStorage.setItem('token', token)
  },

  // Remove token
  removeToken: (): void => {
    if (typeof window === 'undefined') return
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  },

  // Get current user
  getUser: (): User | null => {
    if (typeof window === 'undefined') return null
    const userStr = localStorage.getItem('user')
    if (!userStr) return null
    try {
      return JSON.parse(userStr)
    } catch {
      return null
    }
  },

  // Set user
  setUser: (user: User): void => {
    if (typeof window === 'undefined') return
    localStorage.setItem('user', JSON.stringify(user))
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    return !!authService.getToken()
  },

  // Check if user is admin
  isAdmin: (): boolean => {
    const user = authService.getUser()
    return user?.role === 'admin'
  },

  // Register
  register: async (email: string, password: string, username: string, phone?: string): Promise<{ token: string; user: User }> => {
    const { data } = await axios.post(`${API_URL}/auth/register`, {
      email,
      password,
      username,
      phone
    })
    authService.setToken(data.token)
    authService.setUser(data.user)
    return data
  },

  // Login
  login: async (email: string, password: string): Promise<{ token: string; user: User }> => {
    const { data } = await axios.post(`${API_URL}/auth/login`, {
      email,
      password
    })
    authService.setToken(data.token)
    authService.setUser(data.user)
    return data
  },

  // Logout
  logout: (): void => {
    authService.removeToken()
    window.location.href = '/'
  },

  // Get current user from API
  getMe: async (): Promise<User> => {
    const token = authService.getToken()
    if (!token) throw new Error('Not authenticated')
    
    const { data } = await axios.get(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    authService.setUser(data.user)
    return data.user
  }
}

// Axios interceptor for adding token
axios.interceptors.request.use((config) => {
  const token = authService.getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      authService.logout()
    }
    return Promise.reject(error)
  }
)

