import type {
  IBoxSizeCount,
  ITransactionStats
} from '@/pages/condominiums/dashboard/types'

export type ConnectionKind = 'ethernet' | 'wifi' | 'mobile' | 'none'

export interface BoxesPorTamanho {
  p: number
  m: number
  g: number
  gg: number
  xg: number
}

export interface CountByLabel {
  label: string | null
  total: number
}

export interface CarrierCount {
  carrier: string | null
  networkType: string | null
  total: number
}

export interface ParkSnapshot {
  computedAt: string
  durationMs: number
  observationWindowMinutes: number

  parque: {
    total: number
    comObservacaoRecente: number
    semObservacao: number
    naoResponderam: number
  }

  conectividade: {
    conectadosAoBroker: number | null
    foraDoBroker: number | null
    online: number | null
    comKeepaliveNaJanela: number | null
    indisponivel: boolean
  }

  /**
   * Sinal de vida medido pela idade do keepalive. A flag de conexão ao broker
   * não serve: há device marcado como conectado calado há semanas.
   */
  sinalDeVida: {
    comSinal: number
    porFaixa: { label: string | null; total: number }[]
    mudosComSessaoNoBroker: number
    semNenhumKeepalive: number
    idadeMedianaSegundos: number | null
    indisponivel: boolean
  }

  /** O que só o log do device conta: latência de rede e estado dos daemons. */
  diagnostico: {
    devicesComLog: number
    latenciaBrokerMedianaMs: number | null
    latenciaBrokerP95Ms: number | null
    latenciaBrokerMaxMs: number | null
    devicesComLatenciaAlta: number
    devicesComDaemonTravado: number
    devicesComFalhaTransporte: number
    devicesComTransporteNaoPronto: number
    devicesComFalhaSyncEventos: number
    devicesComFalhaCadastro: number
    devicesComAlarmeDeViolacao: number
    indisponivel: boolean
  }

  energia: {
    semRedeAc: number
    semBateria: number
  }

  operacao: {
    devicesComBoxViolado: number
    boxesViolados: number
    devicesComBoxAberto: number
    boxesAbertos: number
    devicesComFalhaAbertura: number
    boxesComFalhaAbertura: number
    boxesEmAlarmeDeAbertura: number
  }

  bridges: {
    devicesComBridgeOffline: number
    modulosTotal: number
    modulosOffline: number
    devicesComControladoraIndisponivel: number
    devicesComBoxOffline: number
    boxesOffline: number
  }

  encomendas: {
    ativas: number
    comRegistroDeDelivery: number
    boxesTotal: number
    boxesDisponiveis: number
  }

  rede: {
    ethernet: number
    wifi: number
    chip: number
    semConexao: number
    semInformacao: number
    porOperadora: CarrierCount[]
    porTecnologia: CountByLabel[]
  }

  consumoChips: {
    total: number
    semDadoVeye: number
    online: number
    offline: number
    emEstoque: number
    bloqueados: number
    acima80pct: number
    abaixoDoLimite: number
    limiteMb: number
    consumoTotalMb: number
    porOperadora: CountByLabel[]
    porTecnologia: CountByLabel[]
  }

  versoes: {
    app: CountByLabel[]
    firmware: CountByLabel[]
    android: CountByLabel[]
    conformidade: {
      alvoApk: string | null
      atualizados: number | null
      desatualizados: number | null
      semVersao: number | null
      indisponivel: boolean
    }
  }

  cadastro: {
    instalados: number | null
    foraDoCadastro: number | null
    semPolling: number | null
    indisponivel: boolean
  }

  capacidade: {
    totalPorTamanho: BoxesPorTamanho | null
    disponivelPorTamanho: BoxesPorTamanho | null
    devicesSemKeepalive: number | null
    indisponivel: boolean
  }

  saude: {
    semCadastro: number
    discoBaixo: number
    limiteDiscoPercent: number
    relogioDesviado: number
    limiteDesvioSegundos: number
    semHoraAutomatica: number
    barramentoRuidoso: number
    limiteRuidoRazao: number
    fonteMuda: number
    sensorTemperaturaComErro: number
  }

  encomendaMaisAntiga: {
    deliveredAt: string | null
    diasParada: number | null
  }
}

export interface ParkDeviceRow {
  serialNumber: string
  description: string | null
  ownerDescription: string | null

  observadoEm: string | null
  ageSeconds: number | null
  respondeu: boolean
  semObservacao: boolean

  conectadoAoBroker: boolean | null
  keepaliveEm: string | null

  semRedeAc: boolean | null
  semBateria: boolean | null

  modulosOffline: number | null
  controladoraIndisponivel: boolean | null
  boxesOffline: number | null
  boxesViolados: number | null
  boxesAbertos: number | null
  boxesComFalhaAbertura: number | null

  encomendasAtivas: number | null
  boxesTotal: number | null

  appVersion: string | null
  firmwareVersion: string | null
  connectionKind: ConnectionKind | null
  carrier: string | null
  iccid: string | null

  unitCount: number | null
  usersCount: number | null
  storageFreeBytes: number | null
  storageTotalBytes: number | null
  clockSkewSeconds: number | null
  autoTimeEnabled: boolean | null
  moduleMaxRxTxRatio: number | null
  powerAlive: boolean | null
  dbVersion: number | null
  oldestDeliveryAt: string | null
  appDesatualizado: boolean | null

  online: boolean | null
  semKeepalive: boolean | null
  noCadastro: boolean | null
  boxesDisponiveis: number | null

  reinicios: number
  reiniciosInesperados: number
  violacoesEventos: number
  updatesDestravados: number
  acessosTecnicos: number
  quedasConexao: number
  bateriaSemDesfecho: boolean
  bateriaReprovada: boolean
  relogioZerado: boolean
  sensorTemperaturaComErro: boolean | null
}

export interface ParkDeviceList {
  computedAt: string
  total: number
  items: ParkDeviceRow[]
}

export interface ParkMetricPoint {
  fetchedAt: string
  responded: boolean
  acConnected: boolean | null
  batteryConnected: boolean | null
  batteryVolts: number | null
  offlineModules: number | null
  boxesOffline: number | null
  boxesInUse: number | null
  boxesTampered: number | null
  boxesDoorOpen: number | null
  boxesDoorAlarm: number | null
  appVersion: string | null
  firmwareVersion: string | null
  connectionKind: ConnectionKind | null
}

export interface ParkMetricSeries {
  serialNumber: string
  from: string
  to: string
  days: number
  points: ParkMetricPoint[]
}

export interface ParkConnectionChange {
  occurredAt: string
  connected: boolean
  brokerConnected: boolean
  keepaliveAlive: boolean
  keepaliveAt: string | null
  previousConnected: boolean | null
}

export interface ParkConnectionHistory {
  serialNumber: string
  from: string
  to: string
  days: number
  changes: ParkConnectionChange[]
}

/** Uma transição na linha do tempo de presença no broker. */
export interface ParkBrokerChange {
  occurredAt: string
  connected: boolean
  previous: boolean | null
  /** Quando o device entrou no estado anterior. */
  sinceAt: string | null
  /** Quanto durou o estado anterior. */
  durationSeconds: number | null
}

export interface ParkBrokerSeries {
  serialNumber: string
  days: number
  from: string
  to: string
  changes: ParkBrokerChange[]
}

/** Uma transição na linha do tempo de sinal de vida por keepalive. */
export interface ParkKeepaliveChange {
  occurredAt: string
  alive: boolean
  previous: boolean | null
  sinceAt: string | null
  durationSeconds: number | null
  lastKeepaliveAt: string | null
  /** Ciclos perdidos que dispararam a queda. */
  missedCount: number | null
  /** Cadência observada, em segundos. */
  cadenceSeconds: number | null
}

export interface ParkKeepaliveSeries {
  serialNumber: string
  days: number
  from: string
  to: string
  changes: ParkKeepaliveChange[]
}

/** Um device calado, com há quanto tempo não dá sinal. */
export interface ParkMuteDevice {
  serialNumber: string
  keepaliveAt: string | null
  ageSeconds: number | null
  /** Tem sessão no broker apesar de calado — a divergência que interessa. */
  brokerConnected: boolean
}

export interface ParkKeepaliveHealth {
  comSinal: number
  porFaixa: { label: string | null; total: number }[]
  mudosComSessaoNoBroker: number
  semNenhumKeepalive: number
  mudos: ParkMuteDevice[]
  idadeMedianaSegundos: number | null
  indisponivel: boolean
}

export interface ParkDeviceDetail {
  device: {
    id: string
    serialNumber: string
    description: string | null
    ownerDescription: string | null
    activated: boolean
    activatedAt: string | null
  }
  current: ParkDeviceRow
  resumo: {
    dias: number
    observacoes: number
    observacoesComResposta: number
    disponibilidadePercent: number
    tensaoMinima: number | null
    tensaoMedia: number | null
    maxEncomendasAtivas: number | null
  }
  ultimosErros: {
    occurredAt: string
    error: string | null
  }[]
}

export type ParkEvoFilter =
  | 'sem-observacao'
  | 'nao-responderam'
  | 'sem-broker'
  | 'sem-rede-ac'
  | 'sem-bateria'
  | 'box-violado'
  | 'box-aberto'
  | 'falha-abertura'
  | 'bridge-offline'
  | 'controladora-indisponivel'
  | 'box-offline'
  | 'com-encomenda'
  | 'sem-cadastro'
  | 'disco-baixo'
  | 'relogio-desviado'
  | 'sem-hora-automatica'
  | 'barramento-ruidoso'
  | 'fonte-muda'
  | 'app-desatualizado'
  | 'todos'
  | 'no-broker'
  | 'respondendo'
  | 'online'
  | 'sem-keepalive'
  | 'no-cadastro'
  | 'com-box-livre'
  | 'app-atualizado'
  | 'com-reinicio-inesperado'
  | 'reinicio-instavel'
  | 'bateria-sem-desfecho'
  | 'bateria-reprovada'
  | 'com-violacao-evento'
  | 'update-destravado'
  | 'relogio-zerado'
  | 'acesso-tecnico'
  | 'sensor-temperatura-erro'
  | 'com-queda'
  | 'calado-24h'
  | 'mudo-com-broker'

export interface DeviceDropRow {
  serialNumber: string
  description: string | null
  quedas: number
  ultimaQueda: string
}

export interface DropBucket {
  hora: string
  quedas: number
}

export interface ConnectionDropStats {
  from: string
  to: string
  days: number
  totalQuedas: number
  devicesAfetados: number
  devicesInstaveis: number
  limiteInstavel: number
  porHora: DropBucket[]
  porDevice: DeviceDropRow[]
}

export interface DeviceRebootRow {
  serialNumber: string
  condominio: string | null
  descricaoModulocker: string | null
  total: number
  inesperados: number
}

export interface DeviceTamperRow {
  serialNumber: string
  total: number
}

export interface EventIndicators {
  days: number
  reinicios: {
    total: number
    inesperados: number
    devicesInstaveis: number
    limiteInstavel: number
    porDevice: DeviceRebootRow[]
  }
  bateria: {
    testesIniciados: number
    testesAprovados: number
    testesReprovados: number
    semDesfecho: number
  }
  violacoes: {
    total: number
    devicesAfetados: number
    porDevice: DeviceTamperRow[]
  }
  atualizacoes: { destravadas: number }
  acessoTecnico: { total: number }
  relogio: {
    devicesComDataInvalida: number
    seriais: string[]
  }
}

export interface BatteryTestPoint {
  at: string
  passed: boolean
  minBatteryMv: number | null
  endBatteryMv: number | null
  peakDischargeMa: number | null
  minPassMv: number | null
}

/** Um chip monitorado na V.eye, como o dashboard o exibe. */
export interface SimChip {
  serialNumber: string
  description: string | null
  ownerId: string | null
  iccid: string
  phoneNumber: string | null
  carrier: string | null
  carrierAgent: string | null
  technology: string | null
  planoMb: number | null
  consumoMb: number | null
  consumoDiaMb: number | null
  consumoPercentual: number | null
  saldoMb: number | null
  situacao: string | null
  trafego: string | null
  onOff: string | null
  ultimoEvento: string | null
  fetchedAt: string
  emAlerta: boolean
  semDadoVeye: boolean
}

export interface SimConsumptionPoint {
  fetchedAt: string
  consumoMb: number | null
  consumoDiaMb: number | null
  consumoPercentual: number | null
  saldoMb: number | null
  onOff: string | null
  trafego: string | null
}

export interface SimConsumptionSeries {
  serialNumber: string
  iccid: string | null
  from: string
  to: string
  days: number
  points: SimConsumptionPoint[]
}

export interface SimChips {
  limiteMb: number
  total: number
  emAlerta: number
  chips: SimChip[]
}

export interface SimSyncSummary {
  devices: number
  matched: number
  unmatched: number
  enriched: number
  fetchedAt: string
}

export interface DeviceBoxesAvailability {
  serialNumber: string
  total: IBoxSizeCount
  available: IBoxSizeCount
}

export interface DeviceDeliveryStats extends ITransactionStats {
  mlSN?: string | null
  boxesAvailable?: {
    payload?: { items?: (DeviceBoxesAvailability | null)[] }
  }
}

export interface SearchFilter {
  attribute: string
  operator: 'eq' | 'in' | 'gte' | 'lte' | 'between'
  value: unknown
}

export interface DeviceConsoleStore {
  serialNumber: string
  selectedTags: number[]
  openTag: number | null
  cameraResetOpen: boolean
  bind: (serialNumber: string) => void
  toggleTag: (tag: number) => void
  setTags: (tags: number[]) => void
  clearTags: () => void
  openBox: (tag: number) => void
  closeBox: () => void
  setCameraResetOpen: (open: boolean) => void
}

export interface ParkEvoShellResult {
  code: string
  procedure: string
  response?: {
    exitCode: number
    code: string
    stdout: string
    stderr: string
    durationMs: number
  }
  error?: { message?: string }
}
