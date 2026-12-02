/** Prazos oferecidos, em segundos (o backend aceita de 30 a 600). */
export const WATCH_DURATIONS_S = [60, 120, 300, 600]

/** Prazo inicial do seletor. */
export const WATCH_DEFAULT_DURATION_S = 120

/** Espera antes de pedir o vídeo de novo quando o relay ainda não o tem. */
export const WATCH_RETRY_MS = 2000

/**
 * Cabeçalho Authorization das requisições ao relay. A credencial é por câmera e
 * expira com o prazo, e o `<video>` não manda cabeçalho: quem busca é o hls.js.
 */
export const watchAuthorization = (user: string, token: string) =>
  `Basic ${btoa(`${user}:${token}`)}`

/** Rótulo do prazo no seletor. */
export const durationLabel = (seconds: number) =>
  seconds < 60 ? `${seconds} s` : `${seconds / 60} min`

/** Tempo restante até `expiresAt`, em "m:ss" (nunca negativo). */
export const remainingLabel = (expiresAt: number, now: number) => {
  const seconds = Math.max(0, Math.ceil((expiresAt - now) / 1000))
  const minutes = Math.floor(seconds / 60)
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`
}
