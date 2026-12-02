import type { IMlswTemplate } from './templates'
import type { PaginationInfo } from '@/types/common'

/**
 * Estar no ar, como o ews008 devolve: duas leituras e a conjunção delas.
 *
 * A separação é o que importa na tela — `connected` sem `appAlive` é app
 * travado com a rede boa (dá para resolver com um reset remoto), e o contrário
 * é rede caída (alguém precisa ir até lá).
 */
export interface IMlswPresence {
  connected: boolean
  appAlive: boolean
  online: boolean
  lastSeenAt: string | null
  appVersion: string | null
  androidVersion: string | null
}

/** Local de instalação em que o equipamento está agora — feira, show, congresso */
export interface IMlswVenue {
  id: string
  name: string
  arrivedAt: string
}

/** O que aconteceu no equipamento durante uma passagem por um local */
export interface IMlswStayUsage {
  rents: number
  boxes: number
  users: number
  open: number
}

/** Uma passagem do equipamento por um local; `leftAt` nulo é a atual */
export interface IMlswVenueStay {
  id: string
  venue: string
  venueId: string
  arrivedAt: string
  leftAt: string | null
  usage: IMlswStayUsage
}

/** O local como a busca simples o devolve: o cadastro mais o uso de agora */
export interface IMlswVenueRow {
  id: string
  name: string
  location: string | null
  devicesNow: number
  lastArrivalAt: string | null
}

export interface IMlswVenueListResponse {
  data: IMlswVenueRow[]
  info: PaginationInfo
}

export interface IMlswVenueUpsertPayload {
  name: string
  location?: string
}

export interface IMlsw {
  id: string
  createdAt: string
  updatedAt: string
  state: string
  serialNumber: string
  description: string
  emqxSynched: boolean
  settingsSynched: boolean
  draftSettingsConfirmedAt: string
  draftSettingsConfirmedIp: string
  draftSettingsConfirmedUserAgent: string
  template?: IMlswTemplate
  presence?: IMlswPresence
  venue?: IMlswVenue | null
}

export interface IMlswListResponse {
  data: IMlsw[]
  info: PaginationInfo
}

/** Tipos que o catálogo de settings do ews008 declara; decidem o campo da tela */
export type IMlswSettingType = 'Text' | 'Number' | 'Boolean' | 'Enum'

export interface IMlswSettingOption {
  value: string
  label: string
}

/**
 * Uma setting local do equipamento (CONTRATO_MLSW §8.1).
 *
 * `value` já vem no tipo declarado por `type` — o ews008 converte. Segredo vem
 * mascarado, e mandá-lo de volta como está gravaria os asteriscos: por isso a
 * tela só envia os campos que foram efetivamente alterados.
 */
export interface IMlswSetting {
  id: string
  key: string
  value: string | number | boolean
  type: IMlswSettingType
  description: string
  options?: IMlswSettingOption[]
  /** Limites de uma setting Number; o ews008 recusa gravar fora deles */
  min?: number
  max?: number
  /** Tamanho máximo de uma setting Text */
  maxLength?: number
  /** Nome do evento que define esta chave agora; enquanto houver, ela não se edita aqui */
  lockedByVenue?: string
  isSecret: boolean
  updatedAt: string
}

/**
 * O serial não entra: ele nasce no banco, por trigger, no formato `MLSW-000000`.
 * A tela só manda o que o endpoint espera.
 */
export interface ICreateMlswPayload {
  description: string
  templateId?: string
}

export interface IDraftSettingsCode {
  id: string
  serialNumber: string
  draftSettingsCode: string
}
