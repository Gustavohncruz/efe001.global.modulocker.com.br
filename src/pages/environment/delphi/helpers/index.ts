import type { StatTone } from '@/components/common'
import type { KpiTone } from '@/pages/dashboard/components'
import { tomDeEstado } from '@/pages/dashboard/park-evo/detail/helpers'
import type { IArtifact } from '@/pages/manufacturing/types'
import type {
  DelphiAlarm,
  DelphiHistoryType,
  DelphiHistoryValue,
  DelphiHttpProbe,
  DelphiInstall,
  DelphiInstallRequest,
  DelphiMigrateMode,
  DelphiInstallStatus,
  DelphiInstallStrategy,
  DelphiOverview,
  DelphiReleaseOrder,
  DelphiRestart,
  DelphiServiceState,
  DelphiSeverity,
  DelphiStackStatus,
  DelphiThreadStack,
  DelphiTerminationOrigin,
  DelphiWindow
} from '@/pages/environment/types'

export const EMPTY = '-'

export const RESTART_ENDPOINT =
  'POST$delphi/hosts/#parameter/services/#parameter/restart'

export const INSTALL_ENDPOINT = 'POST$delphi/hosts/#parameter/deploy/install'

export const DEFAULT_SERVICE = 'Modulocker_ServerModulockerWebServiceRestHTTP'

const AUTH_SERVICE = 'ModulockerServerWebServiceRestAuth'

export const WINDOWS: { value: DelphiWindow; label: string }[] = [
  { value: '1h', label: '1 h' },
  { value: '4h', label: '4 h' },
  { value: '8h', label: '8 h' },
  { value: '24h', label: '24 h' },
  { value: '7d', label: '7 d' }
]

export const windowLabel = (value: DelphiWindow) =>
  WINDOWS.find((w) => w.value === value)?.label ?? value

const SERVICE_LABELS: Record<string, string> = {
  Modulocker_ServerModulockerWebServiceRestHTTP: 'REST HTTP · armários',
  Modulocker_ServerModulockerWebServiceRest: 'REST App · aplicativo',
  Modulocker_ModulockerRestFrontProd: 'REST Front · backoffice',
  Modulocker_ServerModulockerWebServiceRestIntegrator: 'Integrador',
  ModulockerWebServiceRestManager: 'Manager · rotinas do parque',
  Modulocker_ServerModulockerTaskQueue: 'TaskQueue · fila do parque',
  ServiceMonitorEasyServer: 'W_Service_Monitor',
  [AUTH_SERVICE]: 'Auth'
}

export const serviceLabel = (name: string | null | undefined) =>
  name ? (SERVICE_LABELS[name] ?? name) : 'Serviço não identificado'

/**
 * @param names serviços que a coleta conhece
 * @param chosen serviço escolhido na tabela, se ainda existir no host
 * @returns o escolhido, o padrão (REST HTTP) ou o primeiro do host
 */
export const resolveService = (names: string[], chosen?: string) =>
  [chosen, DEFAULT_SERVICE].find((name) => name && names.includes(name)) ??
  names[0]

export const CATEGORY_LABELS: Record<string, string> = {
  banco: 'Banco de dados',
  armario: 'Comando ao armário',
  push: 'Push',
  redis: 'Redis',
  inicializacao: 'Inicialização',
  whatsapp: 'WhatsApp',
  rabbitmq: 'RabbitMQ',
  sms: 'SMS',
  keepalive: 'Keepalive',
  aplicacao: 'Aplicação',
  monitor: 'W_Service_Monitor',
  reinicio: 'Reinício pelo console',
  falha: 'Queda do processo',
  terminacao: 'Terminação inesperada',
  estado: 'Mudança de estado',
  'falha-inicio': 'Falha ao iniciar',
  recuperacao: 'Recuperação do Windows',
  configuracao: 'Configuração do serviço',
  'log-apagado': 'Log apagado'
}

export const categoryLabel = (category: string) =>
  CATEGORY_LABELS[category] ?? category

export const EVENT_LEVEL_LABELS: Record<number, string> = {
  1: 'crítico',
  2: 'erro',
  3: 'aviso',
  4: 'info',
  0: 'registro'
}

export const isEventError = (level: number) => level === 1 || level === 2

export const ORIGIN_LABELS: Record<DelphiTerminationOrigin, string> = {
  monitor: 'Monitor',
  failure: 'Falha',
  manual: 'Manual',
  unknown: 'Não registrada'
}

export const ORIGIN_TONES: Record<
  DelphiTerminationOrigin | 'pedido',
  StatTone
> = {
  monitor: 'warning',
  failure: 'error',
  manual: 'primary',
  pedido: 'primary',
  unknown: 'default'
}

const TZ = 'America/Sao_Paulo'

const DAY_MS = 86_400_000

export const formatTime = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleTimeString('pt-BR', {
        timeZone: TZ,
        hour: '2-digit',
        minute: '2-digit'
      })
    : EMPTY

export const formatDateTime = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleString('pt-BR', {
        timeZone: TZ,
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    : EMPTY

export const formatUptime = (startedAt: string | null, now: number) => {
  if (!startedAt) return EMPTY
  const minutes = Math.max(
    0,
    Math.floor((now - Date.parse(startedAt)) / 60_000)
  )
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  if (hours < 48) return `${hours} h ${minutes % 60} min`
  return `${Math.floor(hours / 24)} d ${hours % 24} h`
}

export const SEVERITY_LABELS: Record<DelphiSeverity, string> = {
  critical: 'Crítico',
  warning: 'Aviso',
  info: 'Info'
}

export const SEVERITY_TONES: Record<DelphiSeverity, StatTone> = {
  critical: 'error',
  warning: 'warning',
  info: 'default'
}

const SEVERITY_ORDER: Record<DelphiSeverity, number> = {
  critical: 0,
  warning: 1,
  info: 2
}

export const sortAlarms = (alarms: DelphiAlarm[]) =>
  [...alarms].sort(
    (a, b) =>
      SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] ||
      a.openedAt.localeCompare(b.openedAt)
  )

export const alarmSummary = (alarms: DelphiAlarm[]) => {
  const count = (s: DelphiSeverity) =>
    alarms.filter((a) => a.severity === s).length
  return `${count('critical')} críticos · ${count('warning')} avisos · ${count('info')} informativos`
}

/**
 * @param probes leituras das portas HTTP do serviço; código 0 é porta muda, qualquer outro (até 404) é serviço atendendo
 * @returns `ok` nulo quando o serviço não tem porta HTTP
 */
export const httpSummary = (
  probes: DelphiHttpProbe[]
): { text: string; ok: boolean | null } => {
  if (!probes.length) return { text: 'Sem porta HTTP', ok: null }
  const silent = probes.filter((p) => p.code === 0)
  if (silent.length)
    return {
      text: `Sem resposta na ${silent.map((p) => p.port).join(', ')}`,
      ok: false
    }
  const slowest = Math.max(...probes.map((p) => p.ms))
  return { text: `Responde em ${slowest} ms`, ok: true }
}

export type ServiceTone = 'ok' | 'atencao' | 'critico' | 'neutro'

export const SERVICE_TONE_BADGE: Record<ServiceTone, StatTone> = {
  ok: 'success',
  atencao: 'warning',
  critico: 'error',
  neutro: 'default'
}

/**
 * @param pct uso em relação ao limite do W_Service_Monitor, de 0 a 100
 */
export const usageStatus = (pct: number): StatTone =>
  pct >= 80 ? 'error' : pct >= 60 ? 'warning' : 'success'

export interface ServiceRow {
  name: string
  label: string
  status: string
  statusLabel: string
  tone: ServiceTone
  ports: string
  http: { text: string; ok: boolean | null }
  uptime: string
  memory: { text: string; pct: number | null }
  threads: {
    text: string
    pct: number | null
    note?: string
    noteError?: boolean
  }
  handles: string
  terminations: number
  terminationsNote: string
  restartInProgress: boolean
  restartable: boolean
}

const pct = (value: number | null, limit: number | undefined) =>
  value != null && limit
    ? Math.min(100, Math.round((value / limit) * 100))
    : null

export const THREADS_STUCK_CRITICAL = 20

/**
 * @param stuck threads paradas da última coleta; nulo com o serviço parado ou coleta antiga
 * @returns o texto da célula, ou nulo sem paradas
 */
export const stuckNote = (stuck: number | null | undefined) =>
  stuck ? `${stuck} ${stuck === 1 ? 'parada' : 'paradas'}` : null

const terminationsNote = (t: DelphiServiceState['terminations24h']) => {
  if (!t.total) return 'Nenhuma em 24 h'
  return [
    t.monitor && `${t.monitor} do monitor`,
    t.failure && `${t.failure} ${t.failure === 1 ? 'falha' : 'falhas'}`,
    t.manual && `${t.manual} manual`,
    t.unknown && `${t.unknown} sem origem`
  ]
    .filter(Boolean)
    .join(' · ')
}

const serviceTone = (s: DelphiServiceState, httpOk: boolean | null) => {
  if (s.restartInProgress) return 'atencao'
  if (s.status !== 'Running')
    return s.startMode.toLowerCase().startsWith('auto') ? 'critico' : 'neutro'
  if (httpOk === false) return 'critico'
  return s.terminations24h.total > 5 ? 'atencao' : 'ok'
}

const statusLabel = (s: DelphiServiceState) => {
  if (s.restartInProgress) return 'Reiniciando'
  if (s.status === 'Running') return 'Rodando'
  return s.status === 'Stopped' ? 'Parado' : s.status
}

export const serviceRows = (
  services: DelphiServiceState[],
  now: number
): ServiceRow[] =>
  services.map((s) => {
    const running = s.status === 'Running'
    const http = httpSummary(running ? s.http : [])
    return {
      name: s.name,
      label: serviceLabel(s.name),
      status: s.status,
      statusLabel: statusLabel(s),
      tone: serviceTone(s, http.ok),
      ports: s.http.map((p) => p.port).join(', ') || EMPTY,
      http,
      uptime: running ? formatUptime(s.startedAt, now) : EMPTY,
      memory: {
        text:
          s.privateMb == null
            ? EMPTY
            : `${s.privateMb.toLocaleString('pt-BR')}${s.limit ? ` de ${s.limit.memoryMb}` : ''} MB`,
        pct: pct(s.privateMb, s.limit?.memoryMb)
      },
      threads: {
        text:
          s.threads == null
            ? EMPTY
            : `${s.threads}${s.limit ? ` de ${s.limit.threads}` : ''}`,
        pct: pct(s.threads, s.limit?.threads),
        note: stuckNote(s.threadsStuck) ?? undefined,
        noteError: (s.threadsStuck ?? 0) >= THREADS_STUCK_CRITICAL
      },
      handles: s.handles == null ? EMPTY : s.handles.toLocaleString('pt-BR'),
      terminations: s.terminations24h.total,
      terminationsNote: terminationsNote(s.terminations24h),
      restartInProgress: s.restartInProgress,
      restartable: s.name !== AUTH_SERVICE || running
    }
  })

export interface KpiView {
  label: string
  value: number | string
  note: string
  tone: KpiTone
}

export const KPI_LABELS = [
  'Serviços rodando',
  'Terminações em 24 h',
  'Erros da aplicação em 24 h',
  'Disco C livre',
  'Máquina'
]

/**
 * @param freeGb espaço livre no C:, ou nulo sem leitura da máquina
 * @returns `critico` abaixo de 2 GB, `atencao` abaixo de 5 GB
 */
export const diskTone = (freeGb: number | null | undefined): KpiTone =>
  freeGb == null
    ? 'neutro'
    : freeGb < 2
      ? 'critico'
      : freeGb < 5
        ? 'atencao'
        : 'ok'

export const kpis = (overview: DelphiOverview): KpiView[] => {
  const total = overview.services.length
  const running = overview.services.filter((s) => s.status === 'Running').length
  const last24 = overview.terminations.last24h
  const byOrigin = (o: DelphiTerminationOrigin) =>
    last24.filter((t) => t.origin === o).length
  const snap = overview.host.snapshot
  const errors = overview.dependencyErrors24h.reduce(
    (sum, e) => sum + e.count,
    0
  )
  return [
    {
      label: KPI_LABELS[0],
      value: `${running} de ${total}`,
      note:
        overview.services
          .filter((s) => s.status !== 'Running')
          .map((s) => serviceLabel(s.name))
          .join(', ') || 'Todos rodando',
      tone: tomDeEstado(true, running < total, 'atencao')
    },
    {
      label: KPI_LABELS[1],
      value: last24.length,
      note: `${byOrigin('monitor')} do monitor · ${byOrigin('failure')} falhas · ${byOrigin('unknown')} sem origem`,
      tone: 'atencao'
    },
    {
      label: KPI_LABELS[2],
      value: errors,
      note:
        overview.dependencyErrors24h
          .slice()
          .sort((a, b) => b.count - a.count)
          .slice(0, 2)
          .map((e) => `${categoryLabel(e.category)} ${e.count}`)
          .join(' · ') || 'Nenhum',
      tone: 'atencao'
    },
    {
      label: KPI_LABELS[3],
      value: snap ? snap.diskFreeGb : EMPTY,
      note: 'GB livres · aviso abaixo de 5 GB',
      tone: diskTone(snap?.diskFreeGb)
    },
    {
      label: KPI_LABELS[4],
      value: snap
        ? `${Math.round(snap.cpuPct)} % · ${Math.round(snap.memPct)} %`
        : EMPTY,
      note: `CPU · memória · ${snap?.cores ?? '?'} núcleos`,
      tone: 'neutro'
    }
  ]
}

const HOURS = Array.from({ length: 24 }, (_, h) => String(h).padStart(2, '0'))

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)

const shortServiceLabel = (name: string | null) =>
  serviceLabel(name).split(' ·')[0]

/**
 * @returns uma linha por serviço com as 24 horas do dia em Brasília, o mais afetado por último (no topo do heatmap)
 */
export const heatmapSeries = (
  byHour: DelphiOverview['terminations']['byHour7d']
) =>
  [...byHour]
    .sort((a, b) => sum(a.hours) - sum(b.hours))
    .map((row) => ({
      name: shortServiceLabel(row.serviceName),
      data: row.hours.map((y, h) => ({ x: HOURS[h], y }))
    }))

const dayInTz = (at: number) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date(at))

/**
 * @param now instante de referência (a última coleta)
 * @returns os 7 dias corridos até `now`, com zero nos dias sem terminação
 */
export const daySeries = (
  byDay: DelphiOverview['terminations']['byDay7d'],
  now: number
) => {
  const days = Array.from({ length: 7 }, (_, i) =>
    dayInTz(now - (6 - i) * DAY_MS)
  )
  const services = [...new Set(byDay.map((d) => d.serviceName))]
  return {
    categories: days.map((d) => `${d.slice(8, 10)}/${d.slice(5, 7)}`),
    series: services.map((service) => ({
      name: shortServiceLabel(service),
      data: days.map(
        (day) =>
          byDay.find((d) => d.day === day && d.serviceName === service)
            ?.count ?? 0
      )
    }))
  }
}

export interface HistoryRow {
  key: string
  at: string
  service: string
  origin: DelphiTerminationOrigin | 'pedido'
  originLabel: string
  detail: string
}

const RESTART_STATUS: Record<DelphiRestart['status'], string> = {
  requested: 'pedido',
  running: 'em andamento',
  succeeded: 'concluído',
  failed: 'falhou'
}

const TERMINATION_DETAIL: Record<DelphiTerminationOrigin, string> = {
  unknown:
    'Terminou de forma inesperada; o log de Aplicação daquele horário não chegou ao ews038',
  failure:
    'Terminou de forma inesperada, sem Stop do W_Service_Monitor no mesmo instante',
  monitor: 'Durante um reinício pedido pelo console',
  manual: 'Durante um reinício pedido pelo console'
}

/**
 * @returns terminações de 24 h e reinícios pedidos pelo console, do mais recente para o mais antigo
 */
export const historyRows = (
  overview: DelphiOverview,
  now: number
): HistoryRow[] => {
  const dayAgo = now - DAY_MS
  const terminations: HistoryRow[] = overview.terminations.last24h.map(
    (t, i) => ({
      key: `t-${i}-${t.occurredAt}`,
      at: t.occurredAt,
      service: serviceLabel(t.serviceName),
      origin: t.origin,
      originLabel: ORIGIN_LABELS[t.origin],
      detail: t.detail ?? TERMINATION_DETAIL[t.origin]
    })
  )
  const restarts: HistoryRow[] = overview.restarts
    .filter((r) => Date.parse(r.createdAt) >= dayAgo)
    .map((r) => ({
      key: `r-${r.id}`,
      at: r.createdAt,
      service: serviceLabel(r.serviceName),
      origin: 'pedido',
      originLabel: `Pedido · ${r.requestedByName ?? 'console'}`,
      detail: `${r.reason} (${RESTART_STATUS[r.status]}${r.error ? `: ${r.error}` : ''})`
    }))
  return [...terminations, ...restarts].sort((a, b) => b.at.localeCompare(a.at))
}

export const HISTORY_TYPES: { value: DelphiHistoryType; label: string }[] = [
  { value: 'eventos', label: 'Eventos' },
  { value: 'leituras', label: 'Leituras por minuto' },
  { value: 'alarmes', label: 'Alarmes' },
  { value: 'reinicios', label: 'Reinícios' }
]

export const isHistoryType = (
  value: string | null
): value is DelphiHistoryType => HISTORY_TYPES.some((t) => t.value === value)

export const HISTORY_MAX_DAYS = 31

const tzOffsetMs = (at: number) => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: TZ,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
      .formatToParts(new Date(at))
      .map(({ type, value }) => [type, Number(value)])
  )
  return (
    Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second
    ) - at
  )
}

const startOfDayInTz = (ymd: string, plusDays = 0) => {
  const [year, month, day] = ymd.split('-').map(Number)
  const utc = Date.UTC(year, month - 1, day + plusDays)
  return utc - tzOffsetMs(utc)
}

/**
 * @param start primeiro dia, `AAAA-MM-DD`
 * @param end último dia, `AAAA-MM-DD`; vazio vale só o `start`
 * @returns `from` à 0 h do primeiro dia e `to` à 0 h do dia seguinte ao último (exclusivo), em Brasília
 */
export const historyPeriod = (
  start: string,
  end?: string | null
): { from: string; to: string; days: number } => {
  const from = startOfDayInTz(start)
  const to = startOfDayInTz(end || start, 1)
  return {
    from: new Date(from).toISOString(),
    to: new Date(to).toISOString(),
    days: Math.round((to - from) / DAY_MS)
  }
}

export const todayInTz = () => dayInTz(Date.now())

const HISTORY_DATE_KEYS = new Set([
  'occurredAt',
  'collectedAt',
  'startedAt',
  'openedAt',
  'lastSeenAt',
  'resolvedAt',
  'notifiedAt',
  'createdAt',
  'finishedAt'
])

export const isHistoryDateKey = (key: string) => HISTORY_DATE_KEYS.has(key)

/**
 * @returns o valor formatado para a tabela; o CSV leva o valor cru
 */
export const historyCell = (key: string, value: DelphiHistoryValue): string => {
  if (value === null || value === undefined || value === '') return EMPTY
  if (typeof value === 'boolean') return value ? 'sim' : 'não'
  if (HISTORY_DATE_KEYS.has(key) && typeof value === 'string')
    return formatDateTime(value)
  if (key === 'serviceName' && typeof value === 'string')
    return serviceLabel(value)
  if (key === 'category' && typeof value === 'string')
    return categoryLabel(value)
  return String(value)
}

/**
 * @returns o `id` do registro; sem ele (leituras por minuto), serviço + instante, únicos por linha; vazio quando nem isso existe
 */
export const historyRowKey = (row: Record<string, DelphiHistoryValue>) => {
  if (row.id != null) return String(row.id)
  const at = row.collectedAt ?? row.occurredAt ?? row.createdAt ?? row.openedAt
  return at ? `${row.serviceName ?? ''}|${at}` : ''
}

export const historyFileName = (
  hostLabel: string,
  type: DelphiHistoryType,
  from: string,
  to: string
) => `delphi-${hostLabel}-${type}-${from.slice(0, 10)}_${to.slice(0, 10)}.csv`

export const RELEASE_ORDERS: { value: DelphiReleaseOrder; label: string }[] = [
  { value: 'data-desc', label: 'Mais novas' },
  { value: 'data-asc', label: 'Mais antigas' },
  { value: 'versao-desc', label: 'Maior versão' },
  { value: 'versao-asc', label: 'Menor versão' }
]

const versionParts = (version: string) => {
  const [core, ...pre] = version.split('-')
  return {
    numbers: core.split('.').map((part) => Number(part) || 0),
    pre: pre.join('-')
  }
}

/**
 * Compara `1.0.<BuildId>` e `1.0.<BuildId>-dev.g<sha7>` por número, e não como
 * texto: como texto, 1.0.99 viria depois de 1.0.100. A pré-release (devel) fica
 * abaixo da versão sem sufixo de mesmo número.
 */
export const compareVersions = (a: string, b: string) => {
  const left = versionParts(a)
  const right = versionParts(b)
  const length = Math.max(left.numbers.length, right.numbers.length)
  for (let i = 0; i < length; i++) {
    const diff = (left.numbers[i] ?? 0) - (right.numbers[i] ?? 0)
    if (diff) return diff
  }
  if (left.pre === right.pre) return 0
  if (!left.pre) return 1
  if (!right.pre) return -1
  return left.pre < right.pre ? -1 : 1
}

export const sortReleases = (
  releases: IArtifact[],
  order: DelphiReleaseOrder
) => {
  const sign = order.endsWith('desc') ? -1 : 1
  const byVersion = order.startsWith('versao')
  return [...releases].sort(
    (a, b) =>
      sign *
      (byVersion
        ? compareVersions(a.version, b.version)
        : Date.parse(a.createdAt) - Date.parse(b.createdAt))
  )
}

export const isPrerelease = (version: string) => version.includes('-')

export const STRATEGY_LABELS: Record<string, string> = {
  rollout: 'rollout (um serviço por vez)',
  deploy: 'deploy (todos de uma vez)'
}

export const STRATEGY_OPTIONS: {
  value: DelphiInstallStrategy
  label: string
}[] = [
  { value: 'rollout', label: 'Rollout' },
  { value: 'deploy', label: 'Deploy' }
]

export const INSTALL_STATUS_LABELS: Record<DelphiInstallStatus, string> = {
  requested: 'Pedida',
  staging: 'Baixando',
  installing: 'Instalando',
  succeeded: 'Concluída',
  failed: 'Falhou'
}

export const INSTALL_STATUS_TONES: Record<DelphiInstallStatus, StatTone> = {
  requested: 'primary',
  staging: 'primary',
  installing: 'warning',
  succeeded: 'success',
  failed: 'error'
}

export const isInstallOpen = (status: DelphiInstallStatus) =>
  status === 'requested' || status === 'staging' || status === 'installing'

/** Snapshot antes-<carimbo> que cada instalação grava na máquina: o rollback. */
export const isSnapshot = (version: string) => version.startsWith('antes-')

/** O que vai no POST: versão do ews023 leva o artefato; snapshot, não. */
export const installRequest = (
  target: { version: string; artifactId?: string; sha256?: string },
  strategy: DelphiInstallStrategy,
  reason: string
): DelphiInstallRequest =>
  isSnapshot(target.version)
    ? { version: target.version, strategy, reason: reason.trim() }
    : {
        version: target.version,
        artifactId: target.artifactId,
        sha256: target.sha256,
        strategy,
        reason: reason.trim()
      }

/**
 * Por que o botão Instalar está desligado, ou `null` quando pode instalar.
 * Versão do ews023 sem hash não tem como ser conferida na máquina.
 */
export const installBlocker = (
  release: { version: string; hash?: string | null },
  ctx: { allowed: boolean; installed: string | null; busy: boolean }
): string | null => {
  if (!ctx.allowed) return 'Seu perfil não pode instalar pelo painel.'
  if (ctx.busy) return 'Há uma instalação em andamento nesta máquina.'
  if (release.version === ctx.installed) return 'Esta é a versão instalada.'
  if (!isSnapshot(release.version) && !release.hash)
    return 'O ews023 não informou o sha256 desta versão.'
  return null
}

export const MIGRATE_MODE_LABELS: Record<DelphiMigrateMode, string> = {
  status: 'Só leitura',
  up: 'Aplicar'
}

/** Status do MIGRATE-RESULT (deploy/db/migrate.ps1 do Delphi Modulocker). */
const MIGRATE_STATUS: Record<string, { label: string; tone: StatTone }> = {
  ok: { label: 'OK', tone: 'success' },
  error: { label: 'Erro', tone: 'error' },
  integrity: { label: 'Integridade', tone: 'error' },
  'needs-window': { label: 'Precisa de janela', tone: 'warning' },
  'needs-confirmation': { label: 'Precisa de confirmação', tone: 'warning' },
  busy: { label: 'Outro migrate rodando', tone: 'warning' }
}

export const migrateStatus = (status: string | null | undefined) =>
  (status && MIGRATE_STATUS[status]) || {
    label: status || 'Sem resultado',
    tone: 'default' as StatTone
  }

/** Instalações que passaram pelo passo de migrations (pedidas antes dele não têm). */
export const installsWithMigrations = (installs: DelphiInstall[]) =>
  installs.filter((i) => i.migrate || i.migrations || i.migrationLog)

/** Como estava o banco na instalação mais recente que leu as migrations. */
export const latestMigrations = (installs: DelphiInstall[]) =>
  installsWithMigrations(installs).find((i) => i.migrations) ?? null

export const STACK_STATUS_LABELS: Record<DelphiStackStatus, string> = {
  pending: 'Aguardando coleta',
  done: 'Capturada',
  failed: 'Falhou'
}

export const STACK_STATUS_TONES: Record<DelphiStackStatus, StatTone> = {
  pending: 'warning',
  done: 'success',
  failed: 'error'
}

export const hasPendingStack = (stacks: DelphiThreadStack[]) =>
  stacks.some((s) => s.status === 'pending')

/**
 * @param stack captura das pilhas das threads paradas
 * @returns quem pediu a captura: automática (alarme) ou manual com o nome
 */
export const stackOrigin = (stack: DelphiThreadStack) =>
  stack.trigger === 'auto'
    ? 'Automática'
    : `Manual · ${stack.requestedByName ?? stack.requestedByEmail ?? EMPTY}`

/**
 * @param count threads do grupo
 * @param since nascimento da mais antiga do grupo
 */
export const stackGroupTitle = (count: number, since: string | null) =>
  `${count} ${count === 1 ? 'thread' : 'threads'}${since ? `, mais antiga desde ${formatDateTime(since)}` : ''}`

export interface ProgressLine {
  time: string | null
  text: string
  error: boolean
}

const PROGRESS_LINE = /^(\d{2}:\d{2}:\d{2})\s+(.*)$/

/**
 * @param log `progressLog` da instalação: linhas `HH:mm:ss texto` separadas por `\n`
 * @returns as linhas sem vazias; `error` quando o texto começa com `ERRO:`
 */
export const progressLines = (log: string | null | undefined): ProgressLine[] =>
  (log ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = PROGRESS_LINE.exec(line)
      const text = match ? match[2] : line
      return {
        time: match ? match[1] : null,
        text,
        error: text.startsWith('ERRO:')
      }
    })
