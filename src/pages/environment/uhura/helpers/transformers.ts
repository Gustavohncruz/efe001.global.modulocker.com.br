import type {
  UhuraKpis,
  UhuraMatrixRow,
  UhuraPoint,
  UhuraSnapshot,
  UhuraStationRow
} from '@/pages/environment/types'
import { age, count, parkingQueue, plural, rate } from './format'
import {
  actionHref,
  cellHref,
  parkingHref,
  problemHref,
  stationHref
} from './links'
import type { UhuraTone } from './tones'

/**
 * Do retrato do ews038 para o que o painel desenha. A regra que vale para
 * tudo aqui: fonte fora é "-" e etiqueta "A INSTRUMENTAR" ou "SEM FONTE",
 * nunca zero — zero mensagens paradas é boa notícia, e o painel não pode
 * dá-la sem saber.
 */

export interface ProblemChip {
  id: string
  text: string
  tone: UhuraTone
  href: string
}

export const problemChips = (s: UhuraSnapshot): ProblemChip[] =>
  s.problems.map((problem) => ({
    id: problem.id,
    text: problem.title,
    tone:
      problem.severity === 'critical'
        ? 'danger'
        : problem.severity === 'warning'
          ? 'warn'
          : 'neutral',
    href: problemHref(problem)
  }))

export const problemsTitle = (s: UhuraSnapshot) =>
  s.problems.length
    ? `${plural(s.problems.length, 'problema encontrado', 'problemas encontrados')} — o resto da malha está escoando`
    : 'Nenhum problema — a malha está escoando'

// --- KPIs -------------------------------------------------------------------

export interface Kpi {
  name: string
  value: number | string
  note: string
  /** Pela natureza do indicador: o card só tinge quando o valor não é zero. */
  tone: UhuraTone
  tag: string
  /** A métrica não tem fonte nesta leitura (`value` é "-"). */
  missing: boolean
}

const missingKpi = (name: string, tag = 'A INSTRUMENTAR'): Kpi => ({
  name,
  value: '-',
  note: 'sem fonte',
  tone: 'neutral',
  tag,
  missing: true
})

const values = (series: UhuraPoint[]) => series.map(([, value]) => value)

/** A última taxa da série e a variação sobre a média das 24 h. */
const flowKpi = (
  name: string,
  series: UhuraPoint[],
  available: boolean
): Kpi => {
  if (!available || series.length === 0) return missingKpi(name, 'SEM FONTE')
  const points = values(series)
  const last = points[points.length - 1]
  const mean = points.reduce((a, b) => a + b, 0) / points.length
  const pct = mean > 0 ? Math.round(((last - mean) / mean) * 100) : 0
  return {
    name,
    value: rate(last),
    note: `${pct >= 0 ? '+' : ''}${pct}% sobre a média de 24 h`,
    tone: 'neutral',
    tag: 'VICTORIA',
    missing: false
  }
}

/**
 * Contador de 24 h do SDK/station. Sem VictoriaMetrics é SEM FONTE; sem série
 * (nenhum serviço instrumentado reporta) é A INSTRUMENTAR; zero é zero.
 */
const counterKpi = (
  name: string,
  kpis: UhuraKpis | undefined,
  pick: (k: UhuraKpis) => number | null,
  whenAny: { tone: UhuraTone; note: string },
  whenNone: string
): Kpi => {
  if (!kpis?.available) return missingKpi(name, 'SEM FONTE')
  const value = pick(kpis)
  if (value === null) return missingKpi(name)
  return {
    name,
    value,
    note: value ? whenAny.note : whenNone,
    tone: whenAny.tone,
    tag: 'VICTORIA',
    missing: false
  }
}

const oldestPending = (stations: UhuraStationRow[]): string | null =>
  stations
    .map((station) => station.oldestPendingAt)
    .filter((at): at is string => !!at)
    .sort()[0] ?? null

/** Fila com mensagem pronta e ninguém consumindo (pausa pelo painel não conta). */
export const orphanRows = (matrix: UhuraMatrixRow[]) =>
  matrix.filter(
    (row) => (row.ready ?? 0) > 0 && row.consumers === 0 && !row.paused
  )

export const kpis = (s: UhuraSnapshot, now: number): Kpi[] => {
  const known = s.stations.filter((station) => station.outboxPending !== null)
  const pending = known.reduce(
    (sum, station) => sum + (station.outboxPending ?? 0),
    0
  )
  const oldest = age(oldestPending(s.stations), now)
  const parkingDomains = [
    ...new Set(
      s.matrix.filter((row) => row.parking > 0).map((row) => row.domain)
    )
  ]
  const orphans = orphanRows(s.matrix)
  const metricsOff = s.sources.metrics === 'indisponivel'
  const rpcP95 = s.rpc.rows
    .filter((row) => row.p95Ms !== null)
    .sort((a, b) => (b.p95Ms ?? 0) - (a.p95Ms ?? 0))[0]

  return [
    known.length === 0
      ? missingKpi('Parado no outbox', 'SEM RESPOSTA')
      : {
          name: 'Parado no outbox',
          value: pending,
          note: pending
            ? oldest
              ? `mais antigo há ${oldest}`
              : 'pendente'
            : 'vazio',
          tone: 'danger',
          tag: 'OVERVIEW',
          missing: false
        },
    {
      name: 'Em parking',
      value: s.totals.parking,
      note: s.totals.parking ? parkingDomains.slice(0, 2).join(', ') : 'vazio',
      tone: 'danger',
      tag: 'OVERVIEW',
      missing: false
    },
    metricsOff
      ? missingKpi('Filas sem consumidor', 'SEM FONTE')
      : {
          name: 'Filas sem consumidor',
          value: orphans.length,
          note: orphans.length
            ? plural(
                orphans.reduce((sum, row) => sum + (row.ready ?? 0), 0),
                'mensagem',
                'mensagens'
              )
            : 'nenhuma',
          tone: 'danger',
          tag: 'VICTORIA',
          missing: false
        },
    counterKpi(
      'Descartadas sem grupo (24h)',
      s.kpis,
      (k) => k.unroutable24h,
      { tone: 'warn', note: 'sem grupo ligado' },
      'nenhuma'
    ),
    counterKpi(
      'Falhas de handler (24h)',
      s.kpis,
      (k) => k.handlerFailures24h,
      { tone: 'danger', note: 'retry / parking' },
      'nenhuma'
    ),
    s.rpc.available && rpcP95
      ? {
          name: 'RPC p95',
          value: `${count(Math.round(rpcP95.p95Ms ?? 0))} ms`,
          note: rpcP95.method,
          tone: (rpcP95.p95Ms ?? 0) >= 500 ? 'warn' : 'ok',
          tag: 'VICTORIA',
          missing: false
        }
      : missingKpi('RPC p95'),
    counterKpi(
      'Timeouts RPC (24h)',
      s.kpis,
      (k) => k.rpcTimeouts24h,
      { tone: 'warn', note: 'sem resposta' },
      'nenhum'
    ),
    flowKpi('Publicações/s', s.flow.series.publish, s.flow.available),
    flowKpi('Entregas/s', s.flow.series.deliver, s.flow.available),
    counterKpi(
      'Reconexões AMQP (24h)',
      s.kpis,
      (k) => k.amqpReconnects24h,
      { tone: 'danger', note: 'quedas do broker' },
      'nenhuma'
    ),
    {
      name: 'Filas legadas',
      value: s.legacy.length,
      note: s.legacy.length ? 'uhura.<d>.q ainda existem' : 'nenhuma',
      tone: 'warn',
      tag: 'OVERVIEW',
      missing: false
    }
  ]
}

/**
 * O que o painel não consegue mostrar nesta leitura. Sem VictoriaMetrics e
 * Loki, RPC, fluxo, latência e erros não têm fonte: em vez de zeros, a tela
 * diz o que ficou de fora.
 */
export const unavailableSections = (s: UhuraSnapshot): string[] => [
  ...(s.rpc.available ? [] : ['RPC']),
  ...(s.flow.available ? [] : ['fluxo do broker']),
  ...(s.kpis?.available ? [] : ['latência e contadores do SDK']),
  ...(s.errors.available ? [] : ['erros recentes'])
]

// --- coisas paradas -----------------------------------------------------------

export interface RowAction {
  label: string
  href: string
  destructive: boolean
}

export interface StuckRow {
  key: string
  tone: 'danger' | 'warn'
  name: string
  kind: string
  state: string
  actions: RowAction[]
}

/** Outbox parado há mais que isto é problema (o relay publica em segundos). */
const OUTBOX_LATE_SECONDS = 120

/** Tudo o que está parado agora, com a ação que resolve ao lado. Vermelho primeiro. */
export const stuckRows = (s: UhuraSnapshot, now: number): StuckRow[] => {
  const out: StuckRow[] = []
  const firstStation = (row: UhuraMatrixRow) =>
    row.stations[0] ?? s.stations[0]?.name ?? ''

  for (const station of s.stations) {
    if (!station.outboxPending) continue
    const oldestSeconds = station.oldestPendingAt
      ? (now - new Date(station.oldestPendingAt).getTime()) / 1000
      : 0
    const late = oldestSeconds > OUTBOX_LATE_SECONDS
    const old = age(station.oldestPendingAt, now)
    out.push({
      key: `outbox:${station.name}`,
      tone: late ? 'danger' : 'warn',
      name: `outbox · station ${station.name}`,
      kind: 'outbox pendente por station',
      state: `${plural(station.outboxPending, 'pendente', 'pendentes')}${old ? ` · mais antigo há ${old}` : ''}`,
      actions: [
        {
          label: 'Ver outbox',
          href: stationHref(station.name),
          destructive: false
        },
        ...(late
          ? [
              {
                label: 'Republicar todos',
                href: actionHref('outbox-republicar', {
                  station: station.name,
                  all: true
                }),
                destructive: false
              }
            ]
          : [])
      ]
    })
  }

  for (const row of orphanRows(s.matrix)) {
    const target = {
      station: firstStation(row),
      domain: row.domain,
      group: row.group
    }
    out.push({
      key: `orfa:${row.queue}`,
      tone: 'danger',
      name: row.queue,
      kind: 'fila com mensagens e 0 consumidores',
      state: `${plural(row.ready ?? 0, 'pronta', 'prontas')} · 0 consumidores`,
      actions: [
        {
          label: 'Ver fila',
          href: cellHref(row.domain, row.group),
          destructive: false
        },
        {
          label: 'Esvaziar fila',
          href: actionHref('fila-esvaziar', target),
          destructive: true
        }
      ]
    })
  }

  for (const row of s.matrix.filter((item) => item.parking > 0)) {
    const target = {
      station: firstStation(row),
      domain: row.domain,
      group: row.group
    }
    out.push({
      key: `parking:${row.queue}`,
      tone: 'danger',
      name: parkingQueue(row.domain, row.group),
      kind: `parking · ${row.domain} × ${row.group}`,
      state: plural(row.parking, 'em parking', 'em parking'),
      actions: [
        {
          label: 'Ver mensagens',
          href: parkingHref(target.station, row.domain, row.group),
          destructive: false
        },
        {
          label: 'Reprocessar todas',
          href: actionHref('parking-reprocessar', { ...target, all: true }),
          destructive: false
        },
        {
          label: 'Descartar todas',
          href: actionHref('parking-descartar', { ...target, all: true }),
          destructive: true
        }
      ]
    })
  }

  for (const row of s.matrix.filter((item) => item.paused)) {
    const target = {
      station: firstStation(row),
      domain: row.domain,
      group: row.group
    }
    out.push({
      key: `pausa:${row.queue}`,
      tone: 'warn',
      name: row.queue,
      kind: 'consumo pausado pelo painel',
      state: `${plural(row.ready ?? 0, 'pronta', 'prontas')} acumulando · PAUSADO`,
      actions: [
        {
          label: 'Ver célula',
          href: cellHref(row.domain, row.group),
          destructive: false
        },
        {
          label: 'Retomar consumo',
          href: actionHref('fila-retomar', target),
          destructive: false
        }
      ]
    })
  }

  return out.sort((a, b) =>
    a.tone === b.tone ? 0 : a.tone === 'danger' ? -1 : 1
  )
}

// --- stations -----------------------------------------------------------------

export interface Field {
  label: string
  value: string
  tone?: UhuraTone
}

export interface StationView {
  name: string
  deployment: string
  tone: UhuraTone
  state: string
  relayPaused: boolean
  pending: number | null
  fields: Field[]
}

export const stationView = (
  station: UhuraStationRow,
  now: number
): StationView => {
  const unreachable = station.health === 'unreachable'
  const oldestSeconds = station.oldestPendingAt
    ? (now - new Date(station.oldestPendingAt).getTime()) / 1000
    : 0
  const [tone, state]: [UhuraTone, string] = unreachable
    ? ['danger', 'Sem resposta']
    : station.relayPaused
      ? ['warn', 'Relay pausado']
      : oldestSeconds > OUTBOX_LATE_SECONDS
        ? ['danger', 'Fila parada']
        : station.health === 'backlog'
          ? ['warn', 'Acumulando']
          : station.health === 'idle'
            ? ['neutral', 'Sem tráfego']
            : ['ok', 'Escoando']
  const old = age(station.oldestPendingAt, now)

  return {
    name: station.name,
    deployment: station.deployment,
    tone,
    state,
    relayPaused: !!station.relayPaused,
    pending: station.outboxPending,
    fields: [
      {
        label: 'Pendentes',
        value:
          station.outboxPending === null ? '?' : count(station.outboxPending),
        tone: station.outboxPending
          ? 'danger'
          : station.outboxPending === null
            ? 'neutral'
            : undefined
      },
      {
        label: 'Mais antigo',
        value: unreachable ? '?' : (old ?? '-'),
        tone:
          oldestSeconds > OUTBOX_LATE_SECONDS
            ? 'danger'
            : unreachable
              ? 'neutral'
              : undefined
      },
      {
        label: 'Publicadas',
        value: count(station.outboxPublished),
        tone: !station.outboxPublished ? 'neutral' : undefined
      },
      { label: 'Versão', value: station.version ?? '-' },
      { label: 'Banco', value: station.database }
    ]
  }
}

export const stationActions = (view: StationView): RowAction[] => [
  { label: 'Ver outbox', href: stationHref(view.name), destructive: false },
  view.relayPaused
    ? {
        label: 'Retomar relay',
        href: actionHref('relay-retomar', { station: view.name }),
        destructive: false
      }
    : {
        label: 'Pausar relay',
        href: actionHref('relay-pausar', { station: view.name }),
        destructive: false
      }
]

// --- matriz domínio × grupo ---------------------------------------------------

export type CellTone = 'bad' | 'soft' | 'normal' | 'empty' | 'unbound'

export interface CellView {
  key: string
  group: string
  value: string
  sub: string
  tone: CellTone
  paused: boolean
  title: string
  href: string | null
}

export interface MatrixLine {
  domain: string
  note: string | null
  cells: CellView[]
}

export interface MatrixView {
  groups: string[]
  lines: MatrixLine[]
}

export const cellOf = (
  row: UhuraMatrixRow | undefined,
  domain: string,
  group: string
): CellView => {
  const base = { key: `${domain}|${group}`, group }
  if (!row)
    return {
      ...base,
      value: '-',
      sub: 'sem ligação',
      tone: 'empty',
      paused: false,
      title: `${domain} não liga no grupo ${group}`,
      href: null
    }
  const bad =
    row.parking > 0 ||
    ((row.ready ?? 0) > 0 && row.consumers === 0 && !row.paused)
  const soft = !bad && ((row.unacked ?? 0) > 2 || !!row.paused)
  const unbound = row.bound === false
  const sub = row.paused
    ? 'acumulando'
    : unbound
      ? 'sem ligação à exchange'
      : row.parking > 0
        ? `${count(row.parking)} parking · ${count(row.consumers)} cons.`
        : `${count(row.unacked)} s/ack · ${count(row.consumers)} cons.`
  return {
    ...base,
    value: count(row.ready),
    sub,
    tone: unbound && !bad ? 'unbound' : bad ? 'bad' : soft ? 'soft' : 'normal',
    paused: !!row.paused,
    title: `${domain} × ${group}: ${count(row.ready)} prontas, ${count(row.unacked)} sem ack, ${count(row.consumers)} consumidores, ${count(row.parking)} em parking — clique para pausar, retomar ou esvaziar`,
    href: cellHref(domain, group)
  }
}

export const matrixView = (s: UhuraSnapshot): MatrixView => {
  const groups = [...new Set(s.matrix.map((row) => row.group))].sort()
  const domains = [...new Set(s.matrix.map((row) => row.domain))].sort()
  return {
    groups,
    lines: domains.map((domain) => {
      const rows = s.matrix.filter((row) => row.domain === domain)
      const noGroup =
        rows.length > 0 && rows.every((row) => row.bound === false)
      return {
        domain,
        note: noGroup ? 'sem grupo ligado' : null,
        cells: groups.map((group) =>
          cellOf(
            rows.find((row) => row.group === group),
            domain,
            group
          )
        )
      }
    })
  }
}

export interface LegacyView {
  queue: string
  domain: string
  value: string
  state: string
  tone: UhuraTone
  href: string
}

export const legacyViews = (s: UhuraSnapshot): LegacyView[] =>
  s.legacy.map((legacy) => ({
    queue: legacy.queue,
    domain: legacy.domain,
    value:
      legacy.messages === null
        ? '-'
        : plural(legacy.messages, 'mensagem', 'mensagens'),
    state:
      legacy.consumers === null
        ? 'consumidores: sem métrica'
        : plural(legacy.consumers, 'consumidor', 'consumidores'),
    tone: (legacy.messages ?? 0) > 0 ? 'warn' : 'neutral',
    href: actionHref('legado-aposentar', {
      station: legacy.stations[0] ?? s.stations[0]?.name ?? '',
      domain: legacy.domain
    })
  }))
