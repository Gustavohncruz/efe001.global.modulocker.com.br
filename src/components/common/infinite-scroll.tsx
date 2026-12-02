import {
  type FC,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useRef
} from 'react'
import { useTheme } from '@/theme'

interface InfiniteScrollProps {
  children: ReactNode
  /** Dispara ao aproximar-se do fim da lista. */
  onLoadMore: () => void
  /** Há mais itens a carregar. */
  hasMore: boolean
  /** Carga em andamento (evita disparos concorrentes). */
  loading?: boolean
  /** Mensagem exibida ao chegar ao fim. */
  endMessage?: string
  /** Margem do observador (antecipa o carregamento). */
  rootMargin?: string
  rootRef?: RefObject<HTMLElement | null>
}

/**
 * Rolagem infinita reutilizável baseada em IntersectionObserver: renderiza os
 * filhos e observa um sentinela ao final, chamando `onLoadMore` quando visível.
 */
const InfiniteScroll: FC<InfiniteScrollProps> = ({
  children,
  onLoadMore,
  hasMore,
  loading = false,
  endMessage,
  rootMargin = '600px',
  rootRef
}) => {
  const { theme } = useTheme()
  const sentinelRef = useRef<HTMLDivElement>(null)

  // `onLoadMore` estável para o observador sem recriá-lo a cada render.
  const loadMoreRef = useRef(onLoadMore)
  useEffect(() => {
    loadMoreRef.current = onLoadMore
  }, [onLoadMore])

  const handleIntersect = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      if (entries[0]?.isIntersecting && !loading) loadMoreRef.current()
    },
    [loading]
  )

  useEffect(() => {
    const node = sentinelRef.current
    if (!node || !hasMore) return

    const observer = new IntersectionObserver(handleIntersect, {
      root: rootRef?.current ?? null,
      rootMargin
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [hasMore, handleIntersect, rootMargin, rootRef, children])

  return (
    <div className="flex flex-col gap-3">
      {children}

      <div ref={sentinelRef} />

      {loading && (
        <div className="flex justify-center py-4">
          <div
            className="h-6 w-6 animate-spin rounded-full border-2 border-t-transparent"
            style={{ borderColor: theme.decoration.main, borderTopColor: 'transparent' }}
          />
        </div>
      )}

      {!hasMore && !loading && endMessage && (
        <div
          className="py-4 text-center text-xs"
          style={{ color: theme.text.opacity }}
        >
          {endMessage}
        </div>
      )}
    </div>
  )
}

export { InfiniteScroll }
