import type { NavigateFunction } from 'react-router-dom'

let navigator: NavigateFunction | null = null

export const setNavigator = (navigate: NavigateFunction | null) => {
  navigator = navigate
}

/**
 * @param path rota de destino
 * @returns `false` quando ainda não há router montado e o chamador precisa
 * recorrer ao `window.location`
 */
export const navigateTo = (path: string) => {
  if (!navigator) return false

  navigator(path, { replace: true })

  return true
}
