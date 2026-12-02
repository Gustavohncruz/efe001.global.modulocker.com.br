/**
 * Espelha o contrato de `ews005` (park-health) do backend.
 * Qualquer mudança lá precisa refletir aqui.
 *
 * `enum` é proibido no projeto (erasableSyntaxOnly) — usamos const-object +
 * union type, que dá o mesmo uso (`ParkHealthState.ok` como valor e como tipo).
 */

export const ParkHealthState = {
  semResposta: 'SEM_RESPOSTA',
  controladoraMuda: 'CONTROLADORA_MUDA',
  todasBridgesOffline: 'TODAS_BRIDGES_OFFLINE',
  bridgeParcial: 'BRIDGE_PARCIAL',
  ok: 'OK'
} as const

export type ParkHealthState =
  (typeof ParkHealthState)[keyof typeof ParkHealthState]

export const ParkConnection = {
  ethernet: 'ethernet',
  wifi: 'wifi',
  mobile: 'mobile',
  indefinido: 'indefinido'
} as const

export type ParkConnection =
  (typeof ParkConnection)[keyof typeof ParkConnection]

export interface ParkBridgeState {
  address: number
  online: boolean
  enroled: boolean
  description: string
  errorRate: number
}

export interface ParkHealthDevice {
  serialNumber: string
  description: string

  estado: ParkHealthState
  /** Momento em que o device entrou no estado atual — base do "offline desde". */
  desde: string

  statusAt: string | null
  /** Sem resposta dentro da janela de polling do backend. */
  naoRespondeuPolling: boolean

  bridgesTotal: number
  bridgesOnline: number
  bridgesOffline: number
  bridges: ParkBridgeState[]
  controladora: number | null

  boxesTotal: number
  boxesFalhaAbertura: number
  boxesViolados: number
  portasAbertasIndevidas: number
  tamperAtivo: boolean

  redeAc: boolean | null
  bateria: boolean | null
  sirene: boolean

  conexao: ParkConnection
  operadora: string | null
  sinalDbm: number | null

  versao: string | null
  healthIssues: string[]
}

export interface ParkHealthSummary {
  computedAt: string
  durationMs: number
  /** `true` quando o cálculo do parque passou do teto de frescor no backend. */
  stale: boolean

  total: number
  estados: Record<string, number>

  polling: {
    naoResponderam: number
    /** Janela em minutos, enviada pelo backend para a UI não repetir a constante. */
    janelaMinutos: number
  }

  bridges: {
    total: number
    online: number
    offline: number
    modulockersComOffline: number
    modulockersComAoMenosUmaOnline: number
    modulockersSemControladora: number
  }

  operacao: {
    boxesFalhaAbertura: number
    modulockersComFalhaAbertura: number
    portasAbertasIndevidas: number
    modulockersComPortaAberta: number
    boxesViolados: number
    modulockersComBoxViolado: number
    modulockersComTamper: number
  }

  energia: {
    semRedeAc: number
    semBateria: number
    sireneTocando: number
  }

  conectividade: Record<string, number>
  /** Só quem reportou versão — a soma dos totais é menor que `total`. */
  versoes: Array<{ versao: string; total: number }>
  /** Complemento de `versoes`: quem não reportou versão no último status. */
  semVersao: number

  diagnostico: {
    modulockersComIssues: number
    cobertura: number
    issues: Array<{ codigo: string; total: number }>
  }
}

/**
 * Sentinela do recorte "sem versão" — espelha `PARK_VERSION_NONE` do ews005.
 * Nenhuma versão de firmware é esta string, então não colide com um valor real.
 */
export const PARK_VERSION_NONE = 'sem-versao'

export type ParkIssueType =
  | 'bridges'
  | 'sem-controladora'
  | 'falha-abertura'
  | 'porta-aberta'
  | 'violado'
  | 'energia'
  | 'health'
  | 'sem-polling'

export interface ParkInventoryItem {
  serialNumber: string
  description: string
  versao: string | null
  conexao: ParkConnection
  operadora: string | null
  sinalDbm: number | null
  estado: ParkHealthState
  statusAt: string | null
}

/** Uma chamada do polling: resposta (`tbl_017`) ou falha definitiva (`tbl_302`). */
export interface PollingSample {
  at: string
  ok: boolean
  erro?: string
  tentativas?: number
}

export interface PollingHistory {
  serialNumber: string
  horas: number
  desde: string
  /** Retenção do histórico no backend — limite real do eixo. */
  limiteHoras: number
  total: number
  falhas: number
  amostras: PollingSample[]
}
