const STORAGE_KEY = 'ML-PERMISSION-ERRORS'
const MAX_ENDPOINTS = 50

const readStored = (): string[] => {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY)
    const parsed = stored ? JSON.parse(stored) : []

    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

let endpoints = readStored()

const listeners = new Set<() => void>()

const persist = (value: string[]) => {
  endpoints = value

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  } catch {
    /* sessionStorage indisponível — a lista segue só em memória. */
  }

  listeners.forEach((listener) => listener())
}

/**
 * @param listener chamado a cada endpoint registrado ou limpeza da lista
 * @returns a função que cancela a inscrição
 */
export const subscribePermissionErrors = (listener: () => void) => {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

/**
 * @returns a lista corrente de endpoints negados, no formato `METODO$caminho`
 */
export const getPermissionErrors = () => endpoints

export const clearPermissionErrors = () => persist([])

/**
 * @param url url da requisição, com ou sem baseURL e query string
 * @returns o caminho no formato que o cadastro de endpoints usa, sem barra inicial
 */
const normalizePath = (url: string) => {
  const withoutBase = process.env.BASE_URL
    ? url.replace(process.env.BASE_URL, '')
    : url

  return withoutBase.split('?')[0].replace(/^\/+|\/+$/g, '')
}

/**
 * @param method método HTTP da requisição negada
 * @param url url da requisição negada
 */
export const registerPermissionError = (method?: string, url?: string) => {
  if (!url) return

  const path = normalizePath(url)

  if (!path) return

  const endpoint = `${(method ?? 'GET').toUpperCase()}$${path}`

  if (endpoints.includes(endpoint)) return

  persist([...endpoints, endpoint].slice(-MAX_ENDPOINTS))
}
