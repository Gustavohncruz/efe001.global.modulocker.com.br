export type DelphiWindow = '1h' | '4h' | '8h' | '24h' | '7d'

export type DelphiSeverity = 'critical' | 'warning' | 'info'

export type DelphiTerminationOrigin =
  | 'monitor'
  | 'manual'
  | 'failure'
  | 'unknown'

export type DelphiRestartStatus =
  | 'requested'
  | 'running'
  | 'succeeded'
  | 'failed'

export interface DelphiHost {
  id: string
  label: string
  instanceId: string
  region: string
  lastCollectedAt: string | null
}

export interface DelphiMonitorLimit {
  process: string
  managed: boolean
  snapshots: number
  memoryMb: number
  threads: number
  minCpuPct: number
}

export interface DelphiHostSnapshot {
  collectedAt: string
  cores: number
  cpuPct: number
  memPct: number
  diskFreeGb: number
  bootAt: string | null
  appLog: { count: number; maxMb: number; fileMb: number; newest: number }
  monitorLimits: DelphiMonitorLimit[]
}

export interface DelphiHttpProbe {
  port: number
  code: number
  ms: number
}

export interface DelphiAlarm {
  id: string
  rule: string
  severity: DelphiSeverity
  serviceName: string | null
  title: string
  evidence: string
  needsRestart: boolean
  openedAt: string
  lastSeenAt: string
  notifiedAt: string | null
  notifyError: string | null
}

export interface DelphiServiceState {
  name: string
  exe: string
  status: string
  startMode: string
  pid: number
  startedAt: string | null
  collectedAt: string
  cpuPct: number | null
  privateMb: number | null
  workingSetMb: number | null
  threads: number | null
  threadsFixed: number | null
  threadsActive: number | null
  threadsStuck: number | null
  handles: number | null
  http: DelphiHttpProbe[]
  limit: { memoryMb: number; threads: number } | null
  terminations24h: {
    total: number
    monitor: number
    failure: number
    manual: number
    unknown: number
  }
  restartInProgress: boolean
}

export interface DelphiTermination {
  serviceName: string | null
  occurredAt: string
  eventId: number
  origin: DelphiTerminationOrigin
  detail: string | null
}

export interface DelphiRestart {
  id: string
  serviceName: string
  reason: string
  requestedByName: string | null
  status: DelphiRestartStatus
  error: string | null
  createdAt: string
  finishedAt: string | null
}

export interface DelphiOverview {
  host: {
    id: string
    label: string
    instanceId: string
    region: string
    collectingSince: string | null
    lastCollectedAt: string | null
    lastCollectError: string | null
    snapshot: DelphiHostSnapshot | null
  }
  alarms: DelphiAlarm[]
  services: DelphiServiceState[]
  terminations: {
    last24h: DelphiTermination[]
    total7d: number
    byHour7d: { serviceName: string; hours: number[] }[]
    byDay7d: { day: string; serviceName: string; count: number }[]
  }
  restarts: DelphiRestart[]
  dependencyErrors24h: { category: string; count: number }[]
}

export interface DelphiSeriesPoint {
  at: string
  cpuPct: number | null
  privateMb: number | null
  threads: number | null
  threadsFixed: number | null
  threadsActive: number | null
  threadsStuck: number | null
  handles: number | null
  httpMs: number | null
  httpSilent: boolean
  running: boolean
}

export interface DelphiSeries {
  serviceName: string
  window: DelphiWindow
  bucketMinutes: number
  from: string
  limit: { memoryMb: number; threads: number } | null
  points: DelphiSeriesPoint[]
  terminations: DelphiTermination[]
  restarts: DelphiRestart[]
}

export type DelphiStackTrigger = 'auto' | 'manual'

export type DelphiStackStatus = 'pending' | 'done' | 'failed'

export interface DelphiStackGroup {
  count: number
  since: string | null
  frames: string[]
}

export interface DelphiThreadStack {
  id: string
  createdAt: string
  serviceName: string
  exe: string
  trigger: DelphiStackTrigger
  requestedByName: string | null
  requestedByEmail: string | null
  status: DelphiStackStatus
  pid: number | null
  stuck: number | null
  groups: DelphiStackGroup[]
  error: string | null
  capturedAt: string | null
}

export interface DelphiEvent {
  id: string
  occurredAt: string
  log: string
  provider: string
  eventId: number
  level: number
  serviceName: string | null
  routine: string | null
  category: string
  text: string
}

export interface DelphiEvents {
  window: DelphiWindow
  events: DelphiEvent[]
  counts: { category: string; count: number }[]
}

export type DelphiHistoryType = 'eventos' | 'leituras' | 'alarmes' | 'reinicios'

export interface DelphiHistoryQuery {
  type: DelphiHistoryType
  from: string
  to: string
  serviceName?: string
  category?: string
}

export type DelphiHistoryValue = string | number | boolean | null

export interface DelphiHistoryPage {
  type: DelphiHistoryType
  from: string
  to: string
  total: number
  offset: number
  limit: number
  columns: { key: string; label: string }[]
  rows: Record<string, DelphiHistoryValue>[]
}

export interface DelphiStoredRelease {
  name: string
  snapshot: boolean
  commit: string | null
  branch: string | null
  builtAt: string | null
  stagedAt: string | null
  files: { name: string; commit: string }[]
}

export interface DelphiInstalledService {
  name: string
  state: string
  exe: string
  commit: string
  sha256: string
}

export type DelphiInstallStrategy = 'rollout' | 'deploy'

export type DelphiInstallStatus =
  | 'requested'
  | 'staging'
  | 'installing'
  | 'succeeded'
  | 'failed'

/** Instalação pedida pelo painel (ews038 tbl_528). */
export interface DelphiInstall {
  id: string
  version: string
  artifactId: string | null
  strategy: DelphiInstallStrategy
  reason: string
  requestedByName: string | null
  previousVersion: string | null
  status: DelphiInstallStatus
  output: string | null
  error: string | null
  createdAt: string
  finishedAt: string | null
  migrate: DelphiMigrateMode | null
  migrations: DelphiMigrateResult | null
  migrationLog: string | null
  progressLog: string | null
  progressAt: string | null
}

/** Migrations do banco legado no install: status só lê, up aplica. */
export type DelphiMigrateMode = 'status' | 'up'

/** MIGRATE-RESULT do migrate.ps1 (Delphi Modulocker deploy/db). */
export interface DelphiMigrateResult {
  action: string
  status: string
  applied: string[]
  reverted: string[]
  pending: string[]
  dbAhead: string[]
  message: string
}

/** Versão do ews023 (com artefato) ou snapshot antes-* da máquina (sem artefato). */
export interface DelphiInstallRequest {
  version: string
  artifactId?: string
  sha256?: string
  strategy: DelphiInstallStrategy
  reason: string
}

export interface DelphiDeployCurrent {
  installed: string | null
  strategy: string | null
  installedAt: string | null
  releases: DelphiStoredRelease[]
  services: DelphiInstalledService[]
  freeGb: number | null
  minFreeGb: number | null
  readAt: string
}

export type DelphiReleaseOrder =
  | 'data-desc'
  | 'data-asc'
  | 'versao-desc'
  | 'versao-asc'
