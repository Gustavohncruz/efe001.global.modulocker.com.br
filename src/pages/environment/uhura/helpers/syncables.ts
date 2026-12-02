import type {
  UhuraSyncableHandler,
  UhuraSyncablesOverview
} from '@/pages/environment/types'
import { age, count, plural } from './format'
import { UHURA } from './links'
import type { UhuraTone } from './tones'
import type { ProblemChip } from './transformers'

export type UhuraView = 'barramento' | 'syncables'

export const viewOf = (params: URLSearchParams): UhuraView =>
  params.get('visao') === 'syncables' ? 'syncables' : 'barramento'

export const viewHref = (view: UhuraView) =>
  view === 'syncables' ? `${UHURA}?visao=syncables` : UHURA

export type HandlerFilter =
  | 'todos'
  | 'gestor'
  | 'supervisionados'
  | 'esgotados'
  | 'indeterminados'

export type SyncBucket = 'waiting' | 'running' | 'retry' | 'exhausted' | 'done'

export const SYNC_BUCKETS: { id: SyncBucket; label: string }[] = [
  { id: 'waiting', label: 'Aguardando' },
  { id: 'running', label: 'Em execução' },
  { id: 'retry', label: 'Esperando retry' },
  { id: 'exhausted', label: 'Esgotado' },
  { id: 'done', label: 'Sincronizado ou encerrado' }
]

export interface HandlerView {
  key: string
  database: string
  service: string
  origin: string
  mode: string
  indeterminate: boolean
  managed: boolean
  dispatch: string
  buckets: Record<SyncBucket, number> | null
  summary: string
  exhausted: number | null
  announced: string
  staleAnnounce: boolean
}

export interface SyncKpi {
  name: string
  value: string | number
  note?: string
  tone: UhuraTone
}

export interface SyncablesView {
  freshness: string
  title: string
  chips: ProblemChip[]
  kpis: SyncKpi[]
  handlers: HandlerView[]
  filters: { id: HandlerFilter; label: string; total: number }[]
}

const STALE_ANNOUNCE_MS = 24 * 60 * 60 * 1000

/**
 * @param ms intervalo em milissegundos
 * @returns o intervalo na maior unidade inteira ("30 min", "2 h", "45 s")
 */
export const interval = (ms: number): string => {
  if (ms % 3_600_000 === 0) return `${ms / 3_600_000} h`
  if (ms % 60_000 === 0) return `${ms / 60_000} min`
  return `${Math.round(ms / 1000)} s`
}

const bucketsOf = (
  handler: UhuraSyncableHandler
): Record<SyncBucket, number> | null => {
  const counts = handler.counts
  if (!counts) return null
  return {
    waiting: counts.NotSynched ?? 0,
    running: counts.RunningSynch ?? 0,
    retry: counts.ScheduledToRetry ?? 0,
    exhausted: counts.Exhausted ?? 0,
    done: (counts.Synched ?? 0) + (counts.Discarded ?? 0)
  }
}

/**
 * @param now instante da leitura, em ms
 * @returns a linha do handler pronta para a tabela; contagens `null` quando o database não respondeu
 */
export const handlerView = (
  handler: UhuraSyncableHandler,
  now: number
): HandlerView => {
  const buckets = bucketsOf(handler)
  const intervalMs = handler.params?.indeterminate?.intervalMs
  const announcedAge = age(handler.announcedAt, now)
  return {
    key: `${handler.database}:${handler.service}`,
    database: handler.database,
    service: handler.service,
    origin: [
      handler.database,
      handler.group ? `serviço ${handler.group}` : null,
      handler.version !== null ? `v${handler.version}` : null
    ]
      .filter(Boolean)
      .join(' · '),
    mode: intervalMs ? `Indeterminado · ${interval(intervalMs)}` : 'Comum',
    indeterminate: !!intervalMs,
    managed: handler.enabled,
    dispatch: handler.enabled ? 'Gestor' : 'Serviço',
    buckets,
    summary: buckets
      ? `${count(buckets.waiting)} aguardando · ${count(buckets.running)} em execução · ${count(buckets.retry)} em retry · ${count(buckets.done)} concluídos`
      : 'database sem resposta',
    exhausted: buckets ? buckets.exhausted : null,
    announced: announcedAge ? `há ${announcedAge}` : 'nunca',
    staleAnnounce:
      handler.enabled &&
      (!handler.announcedAt ||
        now - new Date(handler.announcedAt).getTime() > STALE_ANNOUNCE_MS)
  }
}

const matches: Record<HandlerFilter, (handler: HandlerView) => boolean> = {
  todos: () => true,
  gestor: (handler) => handler.managed,
  supervisionados: (handler) => !handler.managed,
  esgotados: (handler) => (handler.exhausted ?? 0) > 0,
  indeterminados: (handler) => handler.indeterminate
}

const FILTER_LABEL: Record<HandlerFilter, string> = {
  todos: 'Todos',
  gestor: 'Despachados pelo gestor',
  supervisionados: 'Só supervisionados',
  esgotados: 'Com esgotados',
  indeterminados: 'Indeterminados'
}

/**
 * @param search trecho do handler ou do database, sem diferenciar maiúsculas
 * @returns os handlers do filtro que contêm o trecho
 */
export const filterHandlers = (
  handlers: HandlerView[],
  filter: HandlerFilter,
  search: string
): HandlerView[] => {
  const text = search.trim().toLowerCase()
  return handlers.filter(
    (handler) =>
      matches[filter](handler) &&
      (!text || handler.key.toLowerCase().includes(text))
  )
}

const sum = (handlers: HandlerView[], bucket: SyncBucket) =>
  handlers.reduce(
    (total, handler) => total + (handler.buckets?.[bucket] ?? 0),
    0
  )

const chipsOf = (
  overview: UhuraSyncablesOverview,
  handlers: HandlerView[]
): ProblemChip[] => {
  const href = viewHref('syncables')
  const exhausted = handlers
    .filter((handler) => (handler.exhausted ?? 0) > 0)
    .sort((a, b) => (b.exhausted ?? 0) - (a.exhausted ?? 0))
    .map((handler) => ({
      id: `esgotados:${handler.key}`,
      text: `${plural(handler.exhausted ?? 0, 'esgotado', 'esgotados')} em ${handler.service}`,
      tone: 'danger' as UhuraTone,
      href
    }))
  const stale = handlers
    .filter((handler) => handler.staleAnnounce)
    .map((handler) => ({
      id: `anuncio:${handler.key}`,
      text:
        handler.announced === 'nunca'
          ? `${handler.service} habilitado sem nunca se anunciar`
          : `${handler.service} habilitado, sem anúncio ${handler.announced}`,
      tone: 'warn' as UhuraTone,
      href
    }))
  const unavailable = overview.unavailable.map((database) => ({
    id: `database:${database}`,
    text: `database ${database} não respondeu`,
    tone: 'warn' as UhuraTone,
    href
  }))
  return [...exhausted, ...stale, ...unavailable]
}

/**
 * @param now instante da leitura, em ms
 * @returns tudo o que a visão de syncables mostra, já em texto de tela
 */
export const syncablesView = (
  overview: UhuraSyncablesOverview,
  now: number
): SyncablesView => {
  const handlers = overview.handlers.map((handler) => handlerView(handler, now))
  const chips = chipsOf(overview, handlers)
  const managed = handlers.filter((handler) => handler.managed).length
  const databases = new Set(handlers.map((handler) => handler.database)).size
  const exhausted = sum(handlers, 'exhausted')
  const retry = sum(handlers, 'retry')
  return {
    freshness: `${plural(databases, 'database', 'databases')} · ${plural(handlers.length, 'handler', 'handlers')}`,
    title: chips.length
      ? `${plural(chips.length, 'coisa pede', 'coisas pedem')} atenção`
      : 'Nada pedindo atenção',
    chips,
    kpis: [
      {
        name: 'Aguardando a vez',
        value: sum(handlers, 'waiting'),
        tone: 'neutral'
      },
      { name: 'Em execução', value: sum(handlers, 'running'), tone: 'neutral' },
      {
        name: 'Esperando retry',
        value: retry,
        tone: retry ? 'warn' : 'neutral'
      },
      {
        name: 'Esgotados',
        value: exhausted,
        tone: exhausted ? 'danger' : 'neutral'
      },
      {
        name: 'Despachados pelo gestor',
        value: `${managed} de ${handlers.length}`,
        note: 'os demais seguem no serviço',
        tone: 'neutral'
      }
    ],
    handlers,
    filters: (Object.keys(matches) as HandlerFilter[]).map((id) => ({
      id,
      label: FILTER_LABEL[id],
      total: handlers.filter(matches[id]).length
    }))
  }
}
