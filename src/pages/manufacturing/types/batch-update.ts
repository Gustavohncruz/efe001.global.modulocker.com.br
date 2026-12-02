// Tipos/enums da seção "Fabricação → Atualização em Lote" (campanhas OTA).
// Espelham os enums canônicos do backend ews023 (models/manufacturing/*).

// Tipo de artefato do repositório unificado (apk, firmware ou ferramenta de
// host). A ferramenta só é listada e baixada: não é instalada em equipamento.
export const ArtifactKind = {
  APK: 'APK',
  FIRMWARE: 'FIRMWARE',
  TOOL: 'TOOL'
} as const

export type ArtifactKind = (typeof ArtifactKind)[keyof typeof ArtifactKind]

export const ARTIFACT_KIND_LABELS: Record<ArtifactKind, string> = {
  [ArtifactKind.APK]: 'APK',
  [ArtifactKind.FIRMWARE]: 'Firmware',
  [ArtifactKind.TOOL]: 'Ferramenta'
}

export const artifactKindLabel = (kind?: string | null): string =>
  kind ? (ARTIFACT_KIND_LABELS[kind as ArtifactKind] ?? kind) : '—'

// Ferramenta de host não é alvo de campanha; o backend também recusa.
export const isCampaignArtifactKind = (kind?: string | null): boolean =>
  kind !== ArtifactKind.TOOL

// Tipo de equipamento alvo de um artefato. Os três primeiros são placas; os
// três últimos, famílias de produto — e os valores vêm em caixas diferentes
// porque é assim que o backend grava.
export const ArtifactDeviceType = {
  CONTROLLER: 'CONTROLLER',
  POWER_MODULE: 'POWER_MODULE',
  LEGACY_CONTROLLER: 'LEGACY_CONTROLLER',
  ML_CONDO_LEGACY: 'mlCondoLegacy',
  ML_CONDO_EVO: 'mlCondoEvo',
  MLGVSW: 'mlgvsw',
  ML_SELF_STORAGE: 'mlSelfStorage',
  MODEM_MD4000SX: 'MODEM_MD4000SX',
  ML_CONDO_EVO_EMULATOR: 'mlCondoEvoEmulator',
  ML_CONDO_LEGACY_EMULATOR: 'mlCondoLegacyEmulator',
  MLGVSW_EMULATOR: 'mlgvswEmulator',
  ML_SELF_STORAGE_EMULATOR: 'mlSelfStorageEmulator'
} as const

export type ArtifactDeviceType =
  (typeof ArtifactDeviceType)[keyof typeof ArtifactDeviceType]

export const ARTIFACT_DEVICE_TYPE_LABELS: Record<ArtifactDeviceType, string> = {
  [ArtifactDeviceType.CONTROLLER]: 'Firmware Controladora',
  [ArtifactDeviceType.POWER_MODULE]: 'Módulo de Potência',
  [ArtifactDeviceType.LEGACY_CONTROLLER]: 'Controladora Legado',
  [ArtifactDeviceType.ML_CONDO_LEGACY]: 'Modulocker Condo',
  [ArtifactDeviceType.ML_CONDO_EVO]: 'Modulocker Cond EVO',
  [ArtifactDeviceType.MLGVSW]: 'Modulocker Guarda-Volumes',
  [ArtifactDeviceType.ML_SELF_STORAGE]: 'Modulocker Self-Storage',
  [ArtifactDeviceType.MODEM_MD4000SX]: 'Modem MD-4000SX',
  [ArtifactDeviceType.ML_CONDO_EVO_EMULATOR]: 'Emulador Modulocker Cond EVO',
  [ArtifactDeviceType.ML_CONDO_LEGACY_EMULATOR]: 'Emulador Modulocker Condo',
  [ArtifactDeviceType.MLGVSW_EMULATOR]: 'Emulador Modulocker Guarda-Volumes',
  [ArtifactDeviceType.ML_SELF_STORAGE_EMULATOR]:
    'Emulador Modulocker Self Storage'
}

export const artifactDeviceTypeLabel = (type?: string | null): string =>
  type ? (ARTIFACT_DEVICE_TYPE_LABELS[type as ArtifactDeviceType] ?? type) : '—'

// Ordem de exibição das pílulas de tipo no picker de artefato da campanha.
export const CAMPAIGN_DEVICE_TYPE_ORDER: ArtifactDeviceType[] = [
  ArtifactDeviceType.CONTROLLER,
  ArtifactDeviceType.LEGACY_CONTROLLER,
  ArtifactDeviceType.ML_CONDO_LEGACY,
  ArtifactDeviceType.ML_CONDO_EVO,
  ArtifactDeviceType.MLGVSW,
  ArtifactDeviceType.ML_SELF_STORAGE,
  ArtifactDeviceType.POWER_MODULE,
  ArtifactDeviceType.MODEM_MD4000SX
]

// Ordem das pílulas na listagem de artefatos: os tipos de campanha e, no fim,
// o que só é baixado.
export const ARTIFACT_DEVICE_TYPE_ORDER: ArtifactDeviceType[] = [
  ...CAMPAIGN_DEVICE_TYPE_ORDER,
  ArtifactDeviceType.ML_CONDO_EVO_EMULATOR,
  ArtifactDeviceType.ML_CONDO_LEGACY_EMULATOR,
  ArtifactDeviceType.MLGVSW_EMULATOR,
  ArtifactDeviceType.ML_SELF_STORAGE_EMULATOR
]

// O parque legado (Delphi) vive num inventário separado do EVO: os alvos de uma
// campanha para esse tipo vêm de /modulockerLegacy, não de /devices.
export const isLegacyCondoDeviceType = (type?: string | null): boolean =>
  type === ArtifactDeviceType.ML_CONDO_LEGACY

// O guarda-volumes também tem inventário próprio (MlswModel, buscado por
// POST /mlsw/search) e não aparece em /devices. Mesmo motivo do predicado acima.
export const isMlgvswDeviceType = (type?: string | null): boolean =>
  type === ArtifactDeviceType.MLGVSW

export const isSelfStorageDeviceType = (type?: string | null): boolean =>
  type === ArtifactDeviceType.ML_SELF_STORAGE

// O modem é de outro domínio: o inventário dele é do ews045, buscado por
// POST /network-device/modem/search. Sem este predicado a campanha do modem cairia
// no ramo padrão e ofereceria seriais de Modulocker — lista errada, e nada na tela
// avisaria disso.
export const isModemDeviceType = (type?: string | null): boolean =>
  type === ArtifactDeviceType.MODEM_MD4000SX

// Estado agregado de uma campanha.
export const CampaignState = {
  notStarted: 'notStarted',
  inProgress: 'inProgress',
  success: 'success',
  errorOnAtLeastOne: 'errorOnAtLeastOne'
} as const

export type CampaignState = (typeof CampaignState)[keyof typeof CampaignState]

export const CAMPAIGN_STATE_LABELS: Record<CampaignState, string> = {
  [CampaignState.notStarted]: 'Não iniciada',
  [CampaignState.inProgress]: 'Em andamento',
  [CampaignState.success]: 'Concluída',
  [CampaignState.errorOnAtLeastOne]: 'Com falhas'
}

export const campaignStateLabel = (state?: string | null): string =>
  state ? (CAMPAIGN_STATE_LABELS[state as CampaignState] ?? state) : '—'

export interface ICampaignTargetStepArgs {
  attempt?: number
  percent?: number
  file?: string
  version?: string
  fromVersion?: string
  reason?: string
}

export interface ICampaignTargetStep {
  step: string
  at: string
  origin?: string
  args?: ICampaignTargetStepArgs | null
}

export interface ICampaignTarget {
  id: string
  createdAt: string
  updatedAt?: string
  state?: string
  deviceSn: string
  notified: boolean
  applied: boolean
  progressPercent: number
  currentStep: string | null
  deviceErrorMessage: string | null
  errorMessage: string | null
  steps: ICampaignTargetStep[] | null
  attempts: number
  lastAttemptAt: string | null
  lastStepAt: string | null
  notifiedAt: string | null
  awaitingConfirmationSince: string | null
  campaignId?: string
}

export interface ICampaign {
  id: string
  createdAt: string
  updatedAt?: string
  state?: string
  publicCode: string | null
  description: string
  initAt: string
  campaignState: CampaignState
  artifactId: string
  artifactKind: ArtifactKind
  artifactVersion: string
  deviceType: string | null
  progressPercent: number
  artifact?: IArtifact
  targets?: ICampaignTarget[]
}

// Campanha criada com início no futuro e ainda não disparada. Não é um estado
// do backend: `notStarted` cobre tanto "agendada" quanto "prestes a rodar".
export const isCampaignScheduled = (campaign: ICampaign): boolean =>
  campaign.campaignState === CampaignState.notStarted &&
  Boolean(campaign.initAt) &&
  new Date(campaign.initAt).getTime() > Date.now()

// Corpo de POST /ota-campaigns.
export interface CreateCampaignPayload {
  artifactId: string
  description: string
  initAt?: string
  devices: string[]
}

// Artefato (apk ou firmware) — espelha ArtifactEntity.serialize() do backend.
// Usado tanto na listagem/detalhe de Firmwares quanto como opção enxuta no
// picker de criação de campanha (que consome apenas um subconjunto dos campos).
export interface IArtifact {
  id: string
  createdAt: string
  updatedAt?: string
  state?: string
  kind: ArtifactKind
  deviceType: string | null
  version: string
  description: string | null
  securityVersion: number
  signed: boolean
  file?: string
  hash?: string
  bucketId?: string
}

// Dispositivo selecionável como alvo da campanha (opção enxuta do picker).
export interface ICampaignDeviceOption {
  serialNumber: string
  description?: string | null
  deviceType?: string | null
  // Só o parque EVO traz o dono resolvido; é ele que vira o rótulo do alvo.
  mlGroup?: { ownerDescription?: string | null } | null
}

// Alvo vindo do inventário do guarda-volumes (POST /mlsw/search).
export interface IMlswDeviceOption {
  serialNumber: string
  description?: string | null
  venue?: { name?: string | null } | null
}

// Alvo já normalizado pelos três inventários, pronto para o picker.
export interface ICampaignTargetOption {
  serialNumber: string
  label: string
  description?: string
}
