import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useListingFilters } from '@/contexts/filters-context'
import { useSearchEventsPage } from '@/services/condominiums'
import {
  type EventSeverity,
  getEventMeta,
  getEventTypesBySeverity
} from '../meta/events-meta'
import { useEventsUiStore } from '../store/events-ui.store'
import {
  EVENTS_CHUNK_SIZE,
  eventsInfiniteStore,
  useEventsInfiniteStore
} from '../store'

const EVENT_TYPES_KEY = 'event[in]'

/** Remove as chaves informadas de um objeto (sem lodash). */
const omit = <T extends Record<string, unknown>>(
  obj: T,
  keys: string[]
): Record<string, unknown> => {
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(obj)) {
    if (!keys.includes(key)) result[key] = value
  }
  return result
}

/** Contagens por severidade derivadas do facet (tipo→severidade). */
export interface SeverityCounts {
  all: number
  ok: number
  warn: number
  err: number
  info: number
}

/**
 * Aplica a severidade selecionada como filtro real de tipos (`event[in]`),
 * fazendo interseção com um eventual filtro de tipos vindo da toolbar.
 */
const buildListFilters = (
  base: Record<string, unknown>,
  sev: string
): { filters: Record<string, unknown>; empty: boolean } => {
  if (sev === 'all') return { filters: base, empty: false }

  const sevTypes = getEventTypesBySeverity(sev as EventSeverity)
  const existing = base[EVENT_TYPES_KEY]
    ? String(base[EVENT_TYPES_KEY]).split(',').filter(Boolean)
    : null
  const eff = existing ? existing.filter((t) => sevTypes.includes(t)) : sevTypes

  if (!eff.length) return { filters: base, empty: true }
  return { filters: { ...base, [EVENT_TYPES_KEY]: eff.join(',') }, empty: false }
}

/**
 * Orquestra o scroll infinito dos eventos: zera a janela quando os filtros ou a
 * severidade mudam; carrega o próximo chunk sob demanda; busca o facet (contagem
 * por tipo) sobre os filtros SEM a severidade; expõe contadores/estado à página.
 */
export const useInfiniteEvents = () => {
  const { activeFilters } = useListingFilters()
  const { sev } = useEventsUiStore()
  const { fetchPage } = useSearchEventsPage()
  const { items, total, loaded, trimmed, eventFacets } = useEventsInfiniteStore()

  const [loading, setLoading] = useState(false)
  const [settled, setSettled] = useState(false)
  const loadingRef = useRef(false)

  const baseFilters = useMemo(
    () => omit(activeFilters, ['offset', 'limit']),
    [activeFilters]
  )
  const { filters: listFilters, empty } = useMemo(
    () => buildListFilters(baseFilters, sev),
    [baseFilters, sev]
  )

  const facetKey = useMemo(() => JSON.stringify(baseFilters), [baseFilters])
  const filterKey = useMemo(
    () => JSON.stringify({ ...baseFilters, __sev: sev }),
    [baseFilters, sev]
  )

  const loadMore = useCallback(async () => {
    if (loadingRef.current || empty) return

    const state = eventsInfiniteStore.getState()
    if (state.key !== filterKey) return
    if (state.total > 0 && state.loaded >= state.total) return

    loadingRef.current = true
    setLoading(true)
    try {
      const res = await fetchPage({
        ...listFilters,
        limit: EVENTS_CHUNK_SIZE,
        offset: state.loaded
      })
      if (res) {
        eventsInfiniteStore
          .getState()
          .append(filterKey, res.data ?? [], res.info?.total ?? 0)
      }
    } finally {
      loadingRef.current = false
      setLoading(false)
      setSettled(true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey, listFilters, empty])

  // Reinício + carga inicial quando filtros/severidade mudam (debounce).
  useEffect(() => {
    eventsInfiniteStore.getState().reset(filterKey)
    if (empty) {
      setSettled(true)
      return
    }
    setSettled(false)
    const timeout = setTimeout(() => loadMore(), 300)
    return () => clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey])

  // Facet (contagem por tipo) — só refaz quando os filtros base mudam.
  useEffect(() => {
    const store = eventsInfiniteStore.getState()
    if (store.facetKey === facetKey && store.eventFacets) return
    const timeout = setTimeout(async () => {
      const res = await fetchPage(
        { ...baseFilters, limit: 1, offset: 0 },
        { facets: ['event'] }
      )
      if (res) {
        eventsInfiniteStore
          .getState()
          .setFacets(facetKey, res.info?.facets?.event ?? {})
      }
    }, 300)
    return () => clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facetKey])

  const refresh = useCallback(() => {
    setSettled(false)
    eventsInfiniteStore.getState().reset(filterKey)
    loadMore()
  }, [filterKey, loadMore])

  // Rollup tipo→severidade para os chips.
  const severityCounts = useMemo<SeverityCounts>(() => {
    const counts: SeverityCounts = { all: 0, ok: 0, warn: 0, err: 0, info: 0 }
    if (eventFacets) {
      Object.entries(eventFacets).forEach(([type, n]) => {
        const s = getEventMeta(type).severity
        counts[s] += n
        counts.all += n
      })
    }
    return counts
  }, [eventFacets])

  const hasMore = empty ? false : loaded === 0 ? loading : loaded < total

  return {
    items,
    total,
    loaded,
    trimmed,
    loading,
    settled,
    hasMore,
    empty,
    severityCounts,
    /** Filtros efetivos (com severidade) — usados pelo export p/ casar com a view. */
    exportFilters: listFilters,
    facetsReady: eventFacets != null,
    loadMore,
    refresh
  }
}
