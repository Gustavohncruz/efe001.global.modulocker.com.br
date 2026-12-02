import { lazy, type LazyExoticComponent } from 'react'
import { isChunkLoadError, reloadForNewVersion } from '@/helpers/chunk-reload'

type PageComponent = Parameters<typeof lazy>[0] extends () => Promise<{
  default: infer C
}>
  ? C
  : never

type PageLoader<T> = () => Promise<{ default: T }>

/**
 * @param loader import dinâmico da página, igual ao que `lazy` receberia
 * @returns componente lazy que, quando o chunk não baixa, tenta uma segunda vez
 * e então recarrega a aplicação para buscar o `index.html` da versão nova
 */
const lazyPage = <T extends PageComponent>(
  loader: PageLoader<T>
): LazyExoticComponent<T> =>
  lazy(async () => {
    try {
      return await loader()
    } catch (error) {
      if (!isChunkLoadError(error)) throw error

      try {
        return await loader()
      } catch (retryError) {
        if (!reloadForNewVersion()) throw retryError

        return new Promise<{ default: T }>(() => {})
      }
    }
  })

export { lazyPage }
