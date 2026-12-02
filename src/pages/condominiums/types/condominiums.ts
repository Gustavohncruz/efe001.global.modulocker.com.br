import type { PaginationInfo } from '@/types/common'

export interface ICondominiumMasterAdmin {
  id: string
  userId: string
  name: string
  phone: string
  email: string
  document: string
}

export interface ICondominiumAgent {
  id: string
  name: string
  document: string
  phone: string
  disabled: boolean
}

export interface ICondominiumModulocker {
  id: string
  serialNumber: string
  description: string
  state: string
}

export interface ICondominiumResponse {
  id: string
  deliveryPsw: string
  createdAt: string
  updatedAt: string
  state: string
  publicCode: string
  name: string
  cnpj: string
  description: string
  rua: string
  numero: string
  complemento: string
  bairro: string
  cidade: string
  uf: string
  cep: string
  pais: string
  pictures: []
  validityMinutes: number
  useDeliveryPsw: boolean
  version: string
  condoIdxLegacy?: number
  activated: boolean
  activatedAt?: string
  autoApproveResident: boolean
  residentInviteValidityMin: number
  pickupDeadlineMinutes: number
  enablePickupByPassword: boolean
  passwordLength: number
  passwordAlphanumeric: boolean
  passwordRetries: number
  totpDigits: number
  totpValiditySeconds: number
  showQrCode: number
  blockWhatsapp: boolean
  blockRenewTransaction: boolean
  autoRenewExpiredDeliveries: boolean
  useNewApp: number
  checkNewUserApp: boolean
  latitude?: number | null
  longitude?: number | null
  userEnrollVersion: number
  directResidentEnroll: boolean
  masterAdmin?: ICondominiumMasterAdmin
  modulockers: ICondominiumModulocker[]
  agents?: ICondominiumAgent[]
}

export interface ICondoSettings {
  autoApproveResident: boolean
  residentInviteValidityMin: number
  pickupDeadlineMinutes: number
  enablePickupByPassword: boolean
  passwordLength: number
  passwordAlphanumeric: boolean
  passwordRetries: number
  totpDigits: number
  totpValiditySeconds: number
  showQrCode: boolean
  blockWhatsapp: boolean
  blockRenewTransaction: boolean
  useNewApp: boolean
  checkNewUserApp: boolean
  legacySettings: Record<string, unknown> | null
  directResidentEnroll: boolean
}

/**
 * Linha do POST /condo-management/search. O contrato é o mesmo dos demais
 * `/search` da plataforma (encomendas, eventos): o corpo leva
 * `query/filters/order/limit/offset` e a resposta vem em `{ data, info }`.
 *
 * Só `id` e `name` são garantidos; o restante depende do que o `expand` do
 * request traz. Coleções pesadas (agentes, modulockers) podem vir como lista
 * completa ou apenas como contagem — a tela lê os dois formatos.
 */
export interface ICondoSearchItem extends Partial<ICondominiumResponse> {
  id: string
  name: string
  agentsCount?: number
  modulockersCount?: number
}

export interface ICondoSearchResult {
  data: ICondoSearchItem[]
  info: PaginationInfo
}

/**
 * Condomínio já normalizado para o card da listagem: as contagens são
 * resolvidas uma única vez no transformer, venham elas como lista ou como
 * total.
 */
export type ICondoCardData = ICondoSearchItem & {
  state: string
  activated: boolean
  agentsCount: number
  modulockersCount: number
}

/** Valores do formulário de inclusão/edição de condomínio. */
export interface ICondominiumInitialValues {
  name: string
  cnpj: string
  description: string
  cep: string
  rua: string
  numero: string
  complemento?: string
  bairro: string
  cidade: string
  uf: string
  pais: string
  deliveryPassword: boolean
  autoRenewExpiredDeliveries: boolean
  validityMinutes: number
}

/** Payload enviado ao criar um condomínio. */
export interface ICondominiumCreate {
  name: string
  cnpj: string
  description: string
  cep: string
  rua: string
  numero: string
  complemento?: string
  bairro: string
  cidade: string
  uf: string
  pais: string
  validityMinutes: number
  useDeliveryPsw: boolean
  autoRenewExpiredDeliveries: boolean
}

/** Payload enviado ao atualizar um condomínio (mantém os campos do registro). */
export type ICondominiumUpdate = ICondominiumCreate &
  Partial<ICondominiumResponse>

/**
 * Corpo do PUT /condo-management/location. As duas coordenadas andam juntas:
 * omitir as duas limpa a localização do condomínio.
 */
export interface ICondoLocationPayload {
  condo: string
  latitude?: number
  longitude?: number
}

/** Linha do GET /condo-management/locations — só o que vira pino no mapa. */
export interface ICondoLocation {
  id: string
  publicCode: string
  name: string
  cidade: string
  uf: string
  state: string
  version: string
  latitude: number
  longitude: number
}

/** Etapa da ativação de um modulocker do condomínio. */
export interface ICondoActivationJourneyItem {
  ref: string
  success: boolean
  errorMessage?: string
  durationMs?: number
  executedAt?: string
  attempt?: number
}

/** Resultado consolidado da última ativação disparada. */
export interface ICondoActivationResult {
  condoId: string
  success: boolean
  total: number
  failed: number
  items: ICondoActivationJourneyItem[]
  finishedAt: string
}

/**
 * Resposta do GET /condo-management/activation/:id — resultado consolidado e
 * jornada por modulocker. `windowTtlSeconds` é o tempo restante da janela que
 * trava um novo disparo; quando expira (<= 0), a reativação é liberada.
 */
export interface ICondoActivationResponse {
  condoId: string
  result: ICondoActivationResult | null
  windowTtlSeconds: number
  journey: ICondoActivationJourneyItem[]
}

/** View-model de uma linha da listagem de condomínios. */
export interface ICondominiumCardView {
  id: string
  name: string
  state: string
  isActive: boolean
  statusLabel: string
  deliveryPassword?: string
  hasDeliveryPassword: boolean
  hasCredentialValidity: boolean
  validityHours: number
  validityHoursLabel: string
  validityApproxLabel: string
  agentsCount: number
  agentsLabel: string
  autoRenewLabel: string
  serialNumbers: string[]
  since?: string
  address?: string
  autoApproveResident: string
  version: 'new' | 'legacy' | undefined
}
