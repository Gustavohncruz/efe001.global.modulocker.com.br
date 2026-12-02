const RELOAD_KEY = 'ML-CHUNK-RELOAD'
const RELOAD_WINDOW = 15000

const CHUNK_ERROR_PATTERNS = [
  'failed to fetch dynamically imported module',
  'error loading dynamically imported module',
  'importing a module script failed',
  'unable to preload css',
  'loading chunk',
  'loading css chunk'
]

const errorMessage = (error: unknown) => {
  if (error instanceof Error) return error.message
  if (typeof error === 'string') return error

  return ''
}

/**
 * @param error erro vindo de um `import()`, de um boundary ou de um evento global
 * @returns `true` quando o chunk não pôde ser baixado — o caso do deploy que
 * troca os arquivos com hash enquanto a aba do usuário está aberta
 */
export const isChunkLoadError = (error: unknown): boolean => {
  const message = errorMessage(error).toLowerCase()

  return CHUNK_ERROR_PATTERNS.some((pattern) => message.includes(pattern))
}

/**
 * @returns `true` quando o reload foi disparado; `false` quando já houve um
 * recarregamento nos últimos segundos e insistir entraria em laço
 */
export const reloadForNewVersion = (): boolean => {
  let last = 0

  try {
    last = Number(sessionStorage.getItem(RELOAD_KEY)) || 0
  } catch {
    last = 0
  }

  if (Date.now() - last < RELOAD_WINDOW) return false

  try {
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()))
  } catch {
    last = 0
  }

  window.location.reload()

  return true
}

/**
 * @returns função que remove os listeners registrados
 */
export const installChunkReloadListeners = (): (() => void) => {
  const onPreloadError = (event: Event) => {
    event.preventDefault()
    reloadForNewVersion()
  }

  const onRejection = (event: PromiseRejectionEvent) => {
    if (!isChunkLoadError(event.reason)) return

    event.preventDefault()
    reloadForNewVersion()
  }

  window.addEventListener('vite:preloadError', onPreloadError)
  window.addEventListener('unhandledrejection', onRejection)

  return () => {
    window.removeEventListener('vite:preloadError', onPreloadError)
    window.removeEventListener('unhandledrejection', onRejection)
  }
}
