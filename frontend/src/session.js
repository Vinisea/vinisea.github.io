const TOKEN_KEY = 'portfolio-token'
const USER_NAME_KEY = 'portfolio-user-name'
const SESSION_EVENT = 'portfolio-session-change'

export function getToken() {
  return window.localStorage.getItem(TOKEN_KEY)
}

export function hasSession() {
  return Boolean(getToken())
}

export function getSessionName() {
  return window.localStorage.getItem(USER_NAME_KEY) || 'Administrador'
}

export function saveSession({ token, usuario }) {
  if (!token || !usuario?.nome) {
    throw new Error('A resposta da API não contém os dados necessários para iniciar a sessão.')
  }

  window.localStorage.setItem(TOKEN_KEY, token)
  window.localStorage.setItem(USER_NAME_KEY, usuario.nome)
  window.dispatchEvent(new Event(SESSION_EVENT))
}

export function clearSession() {
  window.localStorage.removeItem(TOKEN_KEY)
  window.localStorage.removeItem(USER_NAME_KEY)
  window.dispatchEvent(new Event(SESSION_EVENT))
}

export function addSessionListener(listener) {
  window.addEventListener(SESSION_EVENT, listener)
  window.addEventListener('storage', listener)

  return () => {
    window.removeEventListener(SESSION_EVENT, listener)
    window.removeEventListener('storage', listener)
  }
}
