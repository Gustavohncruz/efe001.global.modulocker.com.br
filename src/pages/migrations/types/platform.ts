// Tipos da seção "Migrações → Plataforma" (migração do parque legado para a
// nova plataforma). Espelham PlatformMigrationEntity/PlatformMigrationItemEntity
// do backend ews023 — entidade apartada das campanhas OTA de Fabricação.

// Estado agregado da campanha de migração.
export const PlatformMigrationState = {
  notStarted: 'notStarted',
  inProgress: 'inProgress',
  success: 'success',
  errorOnAtLeastOne: 'errorOnAtLeastOne'
} as const

export type PlatformMigrationState =
  (typeof PlatformMigrationState)[keyof typeof PlatformMigrationState]

export const PLATFORM_MIGRATION_STATE_LABELS: Record<
  PlatformMigrationState,
  string
> = {
  [PlatformMigrationState.notStarted]: 'Não iniciada',
  [PlatformMigrationState.inProgress]: 'Em andamento',
  [PlatformMigrationState.success]: 'Concluída',
  [PlatformMigrationState.errorOnAtLeastOne]: 'Com falhas'
}

export const platformMigrationStateLabel = (state?: string | null): string =>
  state
    ? (PLATFORM_MIGRATION_STATE_LABELS[state as PlatformMigrationState] ?? state)
    : '—'

// Identidade que os tablets da campanha assumem ao subir com o EVO.
// `sameSerial` é o comportamento histórico (o aparelho volta como ele mesmo);
// `newSerial` leva a identidade de destino no comando, e cada item da campanha
// carrega o serial para o qual aquele dispositivo vai.
export const PlatformMigrationMode = {
  sameSerial: 'sameSerial',
  newSerial: 'newSerial'
} as const

export type PlatformMigrationMode =
  (typeof PlatformMigrationMode)[keyof typeof PlatformMigrationMode]

export const PLATFORM_MIGRATION_MODE_LABELS: Record<
  PlatformMigrationMode,
  string
> = {
  [PlatformMigrationMode.sameSerial]: 'Mesmo serial',
  [PlatformMigrationMode.newSerial]: 'Novo serial'
}

export const platformMigrationModeLabel = (mode?: string | null): string =>
  mode
    ? (PLATFORM_MIGRATION_MODE_LABELS[mode as PlatformMigrationMode] ?? mode)
    : '—'

// Estado de um item (dispositivo) dentro da campanha.
export const PlatformMigrationItemState = {
  pending: 'pending',
  notified: 'notified',
  inProgress: 'inProgress',
  success: 'success',
  failed: 'failed'
} as const

export type PlatformMigrationItemState =
  (typeof PlatformMigrationItemState)[keyof typeof PlatformMigrationItemState]

export const PLATFORM_MIGRATION_ITEM_STATE_LABELS: Record<
  PlatformMigrationItemState,
  string
> = {
  [PlatformMigrationItemState.pending]: 'Pendente',
  [PlatformMigrationItemState.notified]: 'Notificado',
  [PlatformMigrationItemState.inProgress]: 'Em andamento',
  [PlatformMigrationItemState.success]: 'Concluído',
  [PlatformMigrationItemState.failed]: 'Falhou'
}

export const platformMigrationItemStateLabel = (
  state?: string | null
): string =>
  state
    ? (PLATFORM_MIGRATION_ITEM_STATE_LABELS[
        state as PlatformMigrationItemState
      ] ?? state)
    : '—'

// Um passo do log append-only reportado pelo dispositivo durante a migração.
export interface IPlatformMigrationItemStep {
  step: string
  at: string
  percent?: number | null
  message?: string | null
}

// Item (dispositivo) de uma migração.
export interface IPlatformMigrationItem {
  id: string
  createdAt: string
  updatedAt?: string
  serialNumber: string
  // Nulo numa migração de mesmo serial.
  targetSerialNumber: string | null
  itemState: PlatformMigrationItemState
  currentStep: string | null
  steps: IPlatformMigrationItemStep[] | null
  attempts: number
  errorMessage: string | null
  errorStack: string | null
  notifiedAt: string | null
  lastAttemptAt: string | null
  lastStepAt: string | null
  completedAt: string | null
  migrationId: string
}

// Campanha de migração. O detalhe (GET /:id) NÃO embute os itens — eles vêm
// paginados de GET /:id/items.
export interface IPlatformMigration {
  id: string
  createdAt: string
  updatedAt?: string
  publicCode: string
  description: string
  initAt: string
  migrationState: PlatformMigrationState
  migrationMode: PlatformMigrationMode
  /** Condomínio da importação do legado que disparou a campanha, quando foi ela */
  condoId?: string | null
  legacyArtifactId: string | null
  legacyArtifactVersion: string | null
  evoArtifactId: string
  evoArtifactVersion: string
  itemsTotal: number
  notifiedCount: number
  successCount: number
  failedCount: number
}

// Corpo do POST /platform-migrations. `initAt` ausente = o backend inicia
// imediatamente (agenda para agora + uma folga curta, tempo de enfileirar).
export interface CreatePlatformMigrationPayload {
  description: string
  initAt?: string
  evoArtifactId: string
  migrationMode: PlatformMigrationMode
  devices: IPlatformMigrationDevicePayload[]
  /** Só a importação do legado manda — é por ele que ela acha a campanha depois */
  condoId?: string
}

// Um dispositivo da campanha. `targetSerialNumber` só vai no modo `newSerial`;
// o backend recusa o par se ele vier no modo de mesmo serial.
export interface IPlatformMigrationDevicePayload {
  serialNumber: string
  targetSerialNumber?: string
}

// Campanha "agendada" = ainda não iniciou e o initAt é futuro (estado visual).
export const isPlatformMigrationScheduled = (
  migration: IPlatformMigration
): boolean =>
  migration.migrationState === PlatformMigrationState.notStarted &&
  Boolean(migration.initAt) &&
  new Date(migration.initAt).getTime() > Date.now()

// Percentual de EXECUÇÃO (itens que já terminaram, com sucesso ou falha) — não
// confundir com "percentual de sucesso".
export const platformMigrationExecutionPercent = (
  migration: IPlatformMigration
): number => {
  if (!migration.itemsTotal) return 0

  const completed = (migration.successCount ?? 0) + (migration.failedCount ?? 0)
  return Math.round((completed / migration.itemsTotal) * 100)
}
