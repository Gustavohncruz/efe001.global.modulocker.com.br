import { useCallback, useEffect, useRef, useState } from 'react'
import type { Pagination, PaginationInfo } from '@/types/common'

export interface InfiniteListPage<T> {
  data: T[]
  info?: Partial<PaginationInfo>
}

interface UseInfiniteListOptions {
  chunkSize?: number
  enabled?: boolean
}

/**
 * @param fetchPage busca um trecho da lista a partir do `offset`/`limit` recebidos
 * @param options `chunkSize` é o `limit` de cada request; `enabled` segura a primeira carga
 * @returns itens acumulados; `loadMore` pede o próximo trecho e `loadAll` resolve com a lista inteira
 */
export const useInfiniteList = <T>(
  fetchPage: (pagination: Required<Pagination>) => Promise<InfiniteListPage<T>>,
  { chunkSize = 100, enabled = true }: UseInfiniteListOptions = {}
) => {
  const [items, setItems] = useState<T[]>([])
  const [total, setTotal] = useState<number>()
  const [fetching, setFetching] = useState(false)
  const [done, setDone] = useState(false)
  const [failed, setFailed] = useState(false)

  const fetchRef = useRef(fetchPage)
  const itemsRef = useRef<T[]>([])
  const doneRef = useRef(false)
  const pendingRef = useRef<Promise<void> | null>(null)

  useEffect(() => {
    fetchRef.current = fetchPage
  })

  const fetchNext = useCallback(() => {
    if (pendingRef.current) return pendingRef.current

    setFetching(true)
    pendingRef.current = (async () => {
      try {
        const { data, info } = await fetchRef.current({
          offset: itemsRef.current.length,
          limit: chunkSize
        })
        const next = itemsRef.current.concat(data)
        const reachedEnd =
          data.length < chunkSize ||
          (info?.total !== undefined && next.length >= info.total)

        itemsRef.current = next
        doneRef.current = reachedEnd
        setItems(next)
        setTotal(info?.total)
        setDone(reachedEnd)
        setFailed(false)
      } finally {
        pendingRef.current = null
        setFetching(false)
      }
    })()

    return pendingRef.current
  }, [chunkSize])

  const loadMore = useCallback(() => {
    if (doneRef.current) return
    fetchNext().catch(() => setFailed(true))
  }, [fetchNext])

  const loadAll = useCallback(async () => {
    setFailed(false)
    while (!doneRef.current) await fetchNext()
    return itemsRef.current
  }, [fetchNext])

  useEffect(() => {
    if (enabled) loadMore()
  }, [enabled, loadMore])

  return {
    items,
    total,
    loading: !items.length && !done && !failed,
    loadingMore: fetching && items.length > 0,
    hasMore: !done && !failed,
    loadMore,
    loadAll
  }
}
