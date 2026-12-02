import dayjs from 'dayjs'
import type { TablerIcon } from '@tabler/icons-react'
import type { IEventsResponse } from '../types'
import {
  type CategoryStyle,
  type SeverityStyle,
  getCategoryStyle,
  getSeverityStyle
} from '../meta/events-meta'
import { formatEventArgs } from '../services/args-formatter'

/** Data/hora absoluta pt-BR. */
export const formatDateTime = (date?: string): string =>
  date ? dayjs(date).format('DD/MM/YYYY HH:mm:ss') : '-'

/** Tempo relativo em PT, determinístico. */
export const relativeTime = (date?: string): string => {
  if (!date) return ''
  const diff = Math.max(0, dayjs().diff(dayjs(date), 'second'))
  if (diff < 60) return `há ${diff}s`
  const min = Math.round(diff / 60)
  if (min < 60) return `há ${min} min`
  const h = Math.round(min / 60)
  if (h < 24) return `há ${h} h`
  return `há ${Math.round(h / 24)} d`
}

/** View-model achatado de um evento, pronto para render nas visões + painel. */
export interface EventView {
  id: string
  /** Rótulo legível (backend) com fallback pro código. */
  title: string
  /** Código técnico do evento (enum). */
  code: string
  category: CategoryStyle
  sev: SeverityStyle
  Icon: TablerIcon
  serial: string
  condo?: string
  /** Local/descrição do modulocker. */
  local?: string
  occStr: string
  occRel: string
  recStr: string
  recRel: string
  /** Resumo dos args em uma linha. */
  summary: string
}

/** Deriva o view-model de um evento (severidade, categoria, datas, resumo). */
export const buildEventView = (event: IEventsResponse): EventView => {
  const sev = getSeverityStyle(event.event)
  const category = getCategoryStyle(event.event)

  const summary = formatEventArgs(event.args)
    .filter((f) => f.kind !== 'json')
    .map((f) => `${f.label}: ${f.value}`)
    .join('  ·  ')

  return {
    id: event.id,
    title: event.eventLabel || event.event,
    code: event.event,
    category,
    sev,
    Icon: category.Icon,
    serial: event.device?.deviceSerialNumber || '-',
    condo: event.condominiumName || event.device?.condominiumName,
    local: event.device?.description,
    occStr: formatDateTime(event.at),
    occRel: relativeTime(event.at),
    recStr: formatDateTime(event.createdAt),
    recRel: relativeTime(event.createdAt),
    summary
  }
}
