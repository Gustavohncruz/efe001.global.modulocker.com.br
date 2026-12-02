import { create } from 'zustand'
import type { SeverityFilter } from '../meta/events-meta'

interface EventsUiState {
  /** Severidade selecionada nos chips ('all' = sem filtro). */
  sev: SeverityFilter
  setSev: (sev: SeverityFilter) => void
}

export const eventsUiStore = create<EventsUiState>((set) => ({
  sev: 'all',
  setSev: (sev) => set({ sev })
}))

/** Seletor no padrão da aplicação. */
export const useEventsUiStore = () => ({
  sev: eventsUiStore((s) => s.sev),
  setSev: eventsUiStore((s) => s.setSev)
})

/** Métricas fixas das linhas/cards usadas pelas visões (px). */
export const ROW_METRICS = { rowPadY: 10, iconBox: 34 }
