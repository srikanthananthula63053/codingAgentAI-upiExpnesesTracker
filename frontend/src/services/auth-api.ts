import { apiClient } from './api-client'

export type LoginPayload = {
  email: string
  password: string
}

export type RegisterPayload = {
  fullName: string
  email: string
  password: string
}

export async function login(payload: LoginPayload) {
  const { data } = await apiClient.post<{ success: boolean; data: { accessToken: string } }>(
    '/auth/login',
    payload,
  )
  return data.data
}

export async function register(payload: RegisterPayload) {
  const { data } = await apiClient.post<{ success: boolean; data: { accessToken: string } }>(
    '/auth/register',
    payload,
  )
  return data.data
}

export async function getMe() {
  const { data } = await apiClient.get<{
    success: boolean
    data: {
      id: string
      fullName: string
      email: string
    }
  }>('/auth/me')

  return data.data
}
