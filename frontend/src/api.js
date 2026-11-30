import { clearSession, getToken } from './session'

const API_URL = (
  import.meta.env.VITE_API_URL || 'https://vinisea-github-io.onrender.com/api'
).replace(/\/+$/, '')
const API_ORIGIN = new URL(API_URL).origin

async function request(path, options = {}) {
  const { body, headers = {}, ...requestOptions } = options
  const requestHeaders = new Headers(headers)
  const token = getToken()
  const isFormData = body instanceof FormData

  if (token) {
    requestHeaders.set('Authorization', `Bearer ${token}`)
  }

  if (body !== undefined && !isFormData) {
    requestHeaders.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...requestOptions,
    headers: requestHeaders,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  })
  const responseText = await response.text()
  let responseBody = null

  if (responseText) {
    try {
      responseBody = JSON.parse(responseText)
    } catch {
      responseBody = { message: responseText }
    }
  }

  if (!response.ok) {
    if (response.status === 401 && token) {
      clearSession()
    }

    throw new Error(responseBody?.message || `A solicitação falhou (${response.status}).`)
  }

  return responseBody
}

export function getActivities() {
  return request('/atividade/listar')
}

export function getActivity(id) {
  return request(`/atividade/listar/${encodeURIComponent(id)}`)
}

export function getCategories() {
  return request('/categoria/listar')
}

export function createCategory(category) {
  return request('/categoria/cadastrar', { method: 'POST', body: category })
}

export function updateCategory(id, category) {
  return request(`/categoria/atualizar/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: category,
  })
}

export function deleteCategory(id) {
  return request(`/categoria/deletar/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function login(credentials) {
  return request('/user/login', { method: 'POST', body: credentials })
}

export function registerAccount(account) {
  return request('/user/cadastrar', { method: 'POST', body: account })
}

export function createActivity(activity) {
  return request('/atividade/cadastrar', { method: 'POST', body: activity })
}

export function updateActivity(id, activity) {
  return request(`/atividade/atualizar/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: activity,
  })
}

export function deleteActivity(id) {
  return request(`/atividade/deletar/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function resolveImageUrl(imagePath) {
  if (!imagePath) return ''

  try {
    return new URL(imagePath, `${API_ORIGIN}/`).href
  } catch {
    throw new Error('Não foi possível montar o endereço da imagem da atividade.')
  }
}
