import { api } from './api'

export interface User {
  id: string
  name: string
  email: string
  role: string
}

export interface AuthResponse {
  success: boolean
  token: string
  user: User
}

export const authService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', {
      email,
      password,
    })
    
    if (!response.data.success) {
      throw new Error(response.data.message || 'Login failed')
    }

    return response.data
  },

  async getMe(token: string): Promise<User> {
    const response = await api.get('/users/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!response.data.success) {
      throw new Error('Failed to get user data')
    }

    return response.data.user
  },
}