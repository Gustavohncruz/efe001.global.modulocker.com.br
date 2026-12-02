import { create } from 'zustand'
import type { IEventsResponse } from '../types'

/** Nº de eventos buscados por chunk a cada rolagem até o fim da lista. */
export const EVENTS_CHUNK_SIZE = 96

/**
 * Teto de eventos mantidos em memória (janela deslizante). Ao ultrapassar,
 * descartamos os itens mais antigos (topo) para não sobrecarregar o DOM/JS.
 */
export const MAX_CACHED_EVENTS = EVENTS_CHUNK_SIZE * 15 // 1440

interface EventsInfiniteState {
  /** Assinatura dos filtros atuais; muda => a janela é zerada. */
  key: string
  /** Janela de eventos atualmente renderizável. */
  items: IEventsResponse[]
  /** Total informado pelo servidor (para saber quando parar). */
  total: number
  /** Itens já buscados do servidor = próximo offset absoluto. */
  loaded: number
  /** Acumulado de itens descartados do topo (para compensar a rolagem). */
  trimmed: number
  /** Contagem por tipo (facet), sobre os filtros SEM a severidade. */
  facetKey: string
  eventFacets: Record<string, number> | null
  reset: (key: string) => void
  append: (key: string, chunk: IEventsResponse[], total: number) => void
  setFacets: (facetKey: string, eventFacets: Record<string, number>) => void
}

/** Store base (Zustand) — expõe getState/subscribe para uso fora do React. */
export const eventsInfiniteStore = create<EventsInfiniteState>((set, get) => ({
  key: '',
  items: [],
  total: 0,
  loaded: 0,
  trimmed: 0,
  facetKey: '',
  eventFacets: null,
  reset: (key) => set({ key, items: [], total: 0, loaded: 0, trimmed: 0 }),
  setFacets: (facetKey, eventFacets) => set({ facetKey, eventFacets }),
  append: (key, chunk, total) => {
    const state = get()
    // Filtros mudaram durante o fetch em voo: descarta o chunk obsoleto.
    if (state.key !== key) return

    let items = state.items.concat(chunk)
    let trimmedNow = 0
    if (items.length > MAX_CACHED_EVENTS) {
      trimmedNow = items.length - MAX_CACHED_EVENTS
      items = items.slice(trimmedNow)
    }

    set({
      items,
      total,
      loaded: state.loaded + chunk.length,
      trimmed: state.trimmed + trimmedNow
    })
  }
}))

/** Seletor no padrão da aplicação. */
export const useEventsInfiniteStore = () => ({
  key: eventsInfiniteStore((state) => state.key),
  items: eventsInfiniteStore((state) => state.items),
  total: eventsInfiniteStore((state) => state.total),
  loaded: eventsInfiniteStore((state) => state.loaded),
  trimmed: eventsInfiniteStore((state) => state.trimmed),
  eventFacets: eventsInfiniteStore((state) => state.eventFacets),
  reset: eventsInfiniteStore((state) => state.reset),
  append: eventsInfiniteStore((state) => state.append),
  setFacets: eventsInfiniteStore((state) => state.setFacets)
})
