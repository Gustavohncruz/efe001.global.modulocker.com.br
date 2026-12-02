import type { PaginationInfo } from '@/types/common'

// Cada item de `units` é um nível da unidade habitacional do destinatário
// (Bloco, Torre, Apartamento...), na ordem da hierarquia do condomínio. O back
// devolve os níveis achatados; o `kindId` é o id do tipo de unidade.
export interface ICondoResidentUnit {
  kindId: string
  key: string
  value: string
}

export interface ICondoResidentResponse {
  id: string
  createdAt: string
  updatedAt: string
  state: string
  name: string
  phone: string
  isHandicap: boolean
  receiveOnlyOnHandiBoxes: boolean
  isIfoodUser: boolean
  legacySynched: boolean
  accountId: string
  condoId: string
  condoName: string
  status: string
  residentStatus?: string
  units: ICondoResidentUnit[]
  groupSize?: number
}

export interface ICondoResidentSearchResult {
  data: ICondoResidentResponse[]
  info: PaginationInfo
}

/**
 * @returns `enqueued` é o total de destinatários mandados para a fila e
 * `pruned` o de linhas órfãs removidas do índice antes do envio.
 */
export interface IResidentReindexResult {
  enqueued: number
  pruned: number
}

export interface ICondoResidentActions {
  id: string
  condoId: string
}

// Unidade habitacional do destinatário no envio (POST/PUT): cada item liga um
// tipo de complemento (kindId, ex.: Bloco) ao valor escolhido (ex.: "A"). O
// conjunto dos pares, na ordem da hierarquia do condomínio, identifica a unidade.
export interface IResidentUnit {
  kindId: string
  value: string
}

/** Unidade disponível de um condomínio (GET /units/:condoId). */
export interface IUnitList {
  id: string
  hasUser: boolean
  values: string[]
}

export interface ICondoUnits {
  units: IUnitList[]
}

/**
 * Um destinatário dentro do lote. Com `id` o back atualiza aquele destinatário
 * preservando a chave de sincronismo com o equipamento; sem `id`, cria.
 */
export interface ICondoResidentBulkItem {
  id?: string
  name: string
  units: IResidentUnit[]
  isHandicap?: boolean
  receiveOnlyOnHandiBoxes?: boolean
  isIfoodUser?: boolean
}

/** Cadastro: N destinatários sob um telefone (POST /residents/bulk). */
export interface ICondoResidentsBulkPost {
  phone: string
  condoId: string
  residents: ICondoResidentBulkItem[]
}

/**
 * Edição: a lista COMPLETA dos destinatários daquele telefone no condomínio
 * (PUT /residents/bulk). Quem ficar de fora é removido — é assim que a tela
 * exclui um destinatário.
 */
export interface ICondoResidentsBulkPut {
  accountId: string
  condoId: string
  residents: ICondoResidentBulkItem[]
}

export type ResidentPlatform = 'new' | 'legacy'

export interface IResidentListItem extends ICondoResidentResponse {
  platform: ResidentPlatform
  unitText?: string
  legacy?: {
    state: number
    modulocker: string
    activated: boolean
  }
}

export interface IResidentGroup {
  accountId: string
  phone: string | null
  condoId: string
  condoName: string
  condoVersion: ResidentPlatform
  condoCount: number
  canChangePhone: boolean
  phoneChangeBlockedReason: string | null
  residents: ICondoResidentResponse[]
}

export type ResidentHistoryEvent =
  | 'Created'
  | 'Updated'
  | 'PhoneChanged'
  | 'Blocked'
  | 'Reactivated'
  | 'Approved'
  | 'Denied'
  | 'Removed'
  | 'Synced'

export type ResidentHistoryOrigin =
  | 'panel'
  | 'app'
  | 'bus'
  | 'import'
  | 'enroll'

export interface IResidentHistoryEntry {
  id: string
  event: ResidentHistoryEvent
  origin: ResidentHistoryOrigin
  from: Record<string, unknown> | null
  to: Record<string, unknown> | null
  actorId: string | null
  actorName: string | null
  condoId: string | null
  condoName: string | null
  identifierId: string | null
  identifierName: string | null
  createdAt: string
}

export interface IResidentHistoryPage {
  info: { total: number; limit: number; offset: number }
  data: IResidentHistoryEntry[]
}

export interface IResidentPhoneChangePayload {
  phone: string
  condoId: string
}

export interface IResidentPhoneChangeResult {
  accountId: string
  phone: string
  condos: { id: string; name: string }[]
}

export interface IResidentSyncResult {
  accountId: string
  identifiers: number
}

export interface IResidentPendingAccount {
  accountId: string
  name: string
  phone: string
  complement: string
  residents: ICondoResidentResponse[]
}

export interface IResidentPendingDecidePayload {
  condoId: string
  accountId: string
  approve: boolean
}

export interface IResidentApprovalItem {
  id: string
  platform: ResidentPlatform
  name: string
  phone: string
  unit: string
  waiting: boolean
  updatedAt?: string
  createdAt?: string
  residents: ICondoResidentResponse[]
}
