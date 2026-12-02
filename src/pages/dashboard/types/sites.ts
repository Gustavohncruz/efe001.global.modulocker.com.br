/**
 * Tipos do dashboard de instalações (`dashboards/sites`).
 *
 * O contrato vem do serviço de devices: `GET /dashboard/info` responde com
 * formatos diferentes conforme o escopo — sem condomínio devolve os números do
 * parque inteiro; com condomínio (e opcionalmente com modulocker) devolve o
 * detalhamento da instalação. Por isso os dois formatos são tipados separados e
 * discriminados por `condoAddress`, presente apenas no detalhamento.
 */

/** Quantidade de boxes por tamanho — o corpo do modal "Total". */
export interface IBoxQuantityInfo {
  p: number
  m: number
  g: number
  gg: number
  foodBox?: number
}

/** `GET /dashboard/info` — parque inteiro, sem condomínio selecionado. */
export interface ISiteGeneralInfo {
  modulocker: {
    quantity: number
    info: IBoxQuantityInfo
  }
  online: number
  offline: number
  tampered: {
    quantity: number
    info: IBoxQuantityInfo
  }
  residents: number
}

/** `GET /dashboard/info/{condoId}[/{modulockerId}]` — detalhe da instalação. */
export interface ISiteDetailInfo {
  condoAddress: string
  modulocker: {
    modules: number
    boxes: number
    info: IBoxQuantityInfo
    /** Só vem quando um modulocker específico é consultado. */
    online?: boolean
  }
  available: {
    quantity: number
    info: IBoxQuantityInfo
  }
  waitingPickup: {
    quantity: number
    info: IBoxQuantityInfo
  }
  expired: {
    quantity: number
    info: IBoxQuantityInfo
  }
  tampered: {
    quantity: number
    info: IBoxQuantityInfo
  }
  residents: number
}

export type ISiteInfoResponse = ISiteGeneralInfo | ISiteDetailInfo

/** Diferencia as duas respostas de `/dashboard/info`. */
export const isSiteDetailInfo = (
  info?: ISiteInfoResponse
): info is ISiteDetailInfo =>
  !!info && 'condoAddress' in info

/** Opções de `GET /dashboard/modulockers/{option}`. */
export type SiteModulockersOption = 'offline' | 'tampered'

export interface ISiteModulockerInfo {
  condo?: string
  modulocker: string
  serialNumber: string
  ocurredAt?: string
}

export interface ISiteCondoInfo {
  condo: string
  modulockers: ISiteModulockerInfo[]
}

export interface ISiteCondosInfoResponse {
  condosInfo: ISiteCondoInfo[]
}

/**
 * Linha de `GET /modulocker/set/{accountType}`. É a mesma origem dos ids que
 * `/dashboard/info/{condoId}/{modulockerId}` espera — por isso o seletor de
 * modulocker desta tela não usa os modulockers embutidos em `/condo-management`,
 * que são um espelho com ids próprios.
 */
export interface ISiteSetModulocker {
  id: string
  code: string
  description: string
  serialNumber: string
  condoId?: string
  condoName?: string
  condoAddress?: string
  online: boolean
  state: string
}
