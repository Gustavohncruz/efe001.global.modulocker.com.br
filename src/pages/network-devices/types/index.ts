import type { PaginationInfo } from '@/types/common'

/**
 * Presença do modem, nas duas metades que importam.
 *
 * Não é um booleano só de propósito: estar no broker e estar reportando são
 * coisas diferentes, e a diferença decide a providência. Aparelho no broker sem
 * keepalive é agente travado, que um comando remoto resolve; sem broker é link
 * caído, que pode exigir alguém no local.
 */
export interface IModemPresence {
  /** Conectado ao broker, segundo o próprio EMQX. */
  connected: boolean
  /** Mandou keepalive dentro da janela — o agente está vivo. */
  keepaliveFresh: boolean
  /** As duas coisas ao mesmo tempo. */
  online: boolean
  lastKeepaliveAt: string | null
}

/**
 * Onde o aparelho diz estar, deduzido da célula servidora — o modem não tem GPS.
 *
 * Não substitui a coordenada do local de instalação, que é cadastro e é exata.
 * Esta erra de centenas de metros a alguns quilômetros, e é para isso que serve
 * o `accuracyM`: mostrar o ponto sem o raio faria a tela mentir.
 */
export interface IModemLocation {
  latitude: number
  longitude: number
  /** Raio de incerteza em metros, como a base de células devolveu. */
  accuracyM: number | null
  source: string | null
  at: string | null
}

/**
 * Consumo de dados móveis da janela, somado pelo backend a partir dos contadores
 * que o aparelho reporta.
 *
 * `resets` conta quantas vezes o contador do modem zerou no período — cada uma é
 * um reboot. O tráfego entre a última amostra e o desligamento ninguém mediu, e
 * nenhuma conta o recupera: com reset, o número é **piso**, não total.
 */
export interface IModemUsage {
  from: string
  to: string
  rxBytesWan: number
  txBytesWan: number
  totalBytesWan: number
  resets: number
}

export interface IModem {
  id: string
  /** Local de instalação. `null` enquanto ninguém o cadastrou. */
  siteId: string | null
  /** Como o equipamento é chamado na operação. */
  description: string | null
  /** Número de série da etiqueta, digitado pelo operador no provisionamento. */
  serialNumber: string | null
  ssid: string | null
  iccid: string | null
  line: string | null
  operator: string | null
  apn: string | null
  lanMac: string | null
  lanIp: string | null
  firmware: string | null
  agentVersion: string | null
  model: string | null
  apnUser?: string | null
  status: 'provisioning' | 'online' | 'offline' | 'error'
  lastSeenAt: string | null

  presence: IModemPresence
  /** Última leitura da rede móvel. `null` até a primeira telemetria chegar. */
  mobile: IModemMobile | null
  /** Último local conhecido pela célula. `null` enquanto nenhuma célula resolveu. */
  location: IModemLocation | null
  /** Consumo dos últimos 30 dias. `null` com menos de duas amostras no período. */
  usage: IModemUsage | null
  /** O usuário do modem já existe no broker. */
  emqxSynched: boolean
  /** O aparelho confirmou que aplicou as settings. */
  settingsSynched: boolean

  createdAt: string
  updatedAt: string
}

export interface IModemListResponse {
  data: IModem[]
  info: PaginationInfo
}

/**
 * Cadastro do modem pela tela, antes da bancada.
 *
 * O número de série não entra: ele nasce no banco, por trigger, e é o que a
 * ferramenta de bancada grava no aparelho como usuário do broker.
 */
export interface ICreateModemPayload {
  /** Local de instalação. */
  site_id?: string
  /** Como o equipamento é chamado na operação. */
  description: string
  operator?: string
  apn?: string
  /** Só de tela: decide se a credencial da APN viaja no payload. */
  hasApnCredentials?: boolean
  apn_user?: string
  apn_password?: string
  line?: string
}

/** `null` limpa o campo; ausente mantém o que está gravado. */
export interface IUpdateModemPayload {
  description?: string
  model?: string
  site_id?: string | null
  operator?: string | null
  /** `null` volta para a APN padrão da operadora. */
  apn?: string | null
  /** `null` tira a credencial da APN: o backend apaga o usuário e a senha. */
  apn_user?: string | null
  apn_password?: string
  line?: string | null
}

export type ModemConnectionPeriod = '24h' | '7d' | '15d' | '30d'

/** Uma conexão do modem ao broker, da conexão à desconexão. */
export interface IModemBrokerSession {
  connectedAt: string
  /** `null` enquanto a sessão está aberta. */
  disconnectedAt: string | null
  /** Motivo no vocabulário do EMQX; vazio quando o fim foi estimado. */
  disconnectReason: string | null
  /** O fim veio da conferência periódica, e não do evento do broker. */
  disconnectEstimated: boolean
  ipAddress: string | null
  keepaliveS: number | null
}

/** Um período em que o keepalive do agente chegou sem interrupção. */
export interface IModemKeepaliveWindow {
  startedAt: string
  /** `null` enquanto o keepalive segue chegando. */
  endedAt: string | null
  lastAt: string
  count: number
}

export interface IModemConnection {
  period: ModemConnectionPeriod
  from: string
  to: string
  /** Desde quando há registro; antes disso o período é desconhecido, não "fora". */
  coveredFrom: string | null
  connected: boolean
  sessions: IModemBrokerSession[]
  keepalive: IModemKeepaliveWindow[]
  summary: {
    brokerConnectedPct: number | null
    brokerLongestOutageS: number | null
    disconnects: number
    reasons: Record<string, number>
    keepalivePct: number | null
    keepaliveLongestGapS: number | null
    keepaliveGaps: number | null
  }
}

export interface IModemModelPort {
  port: string
  label: string
  link: ModemClientLink
}

export interface IModemModel {
  model: string
  ports: IModemModelPort[]
}

/** O código que o operador leva para a bancada. Fica fora da listagem. */
export interface IModemSettingsCode {
  id: string
  serialNumber: string | null
  settingsCode: string | null
}

export type ModemResetPulseStatus = 'running' | 'done' | 'failed'

export interface IModemResetPulseResult {
  sent: boolean
  busy: boolean
}

export interface IModemResetPulseResponse {
  status: ModemResetPulseStatus | null
  requested_at: string | null
  started_at: string | null
  ended_at: string | null
  duration_seconds: number | null
  error: string | null
}

export interface IModemResetPulse {
  status: ModemResetPulseStatus | null
  requestedAt: string | null
  startedAt: string | null
  endedAt: string | null
  durationSeconds: number | null
  error: string | null
}

/** A rede que a plataforma gravou, e as settings que o agente recebeu. */
export interface IModemSettings {
  id: string
  serialNumber: string | null
  network: {
    ssid: string | null
    /** A senha não vem aqui: ela tem endpoint próprio, liberado só ao Devops. */
    hasWifiPassword: boolean
    operator: string | null
    apn: string | null
    apnUser: string | null
    line: string | null
    lanIp: string | null
    lanMask: string | null
    /** Nulo é o padrão do aparelho: ligado. */
    dhcpEnabled: boolean | null
    dhcpStart: string | null
    dhcpEnd: string | null
    dhcpLeaseHours: number | null
    dns1: string | null
    dns2: string | null
    /** Feitas na página local do aparelho. */
    dhcpReservations: { mac: string; ip: string; name?: string }[]
  }
  localAccess: {
    adminUser: string | null
    /** A senha não vem aqui: ela tem endpoint próprio, liberado só ao Devops. */
    hasAdminPassword: boolean
  }
  agentSettings: Record<string, string>
  agentVersion: string | null
  firmware: string | null
}

export interface IModemClient {
  hostname?: string
  ip?: string
  mac?: string
  expires?: string
  /** Por onde ele chegou: decide a linha do diagrama. */
  link: 'wifi' | 'ethernet'
  /** Nome do cadastro, quando o MAC casa com um dispositivo esperado. */
  name?: string
  deviceId?: string
  /** Por onde deveria chegar. Diferente do `link` significa ligação trocada. */
  expectedLink?: 'wifi' | 'ethernet'
  /** `false` é um cadastrado que o aparelho não viu: está faltando. */
  present?: boolean
  kind?: ModulockerKind | null
  modulockerSerial?: string | null
}

export interface IModemClientsResponse {
  /** `false` quando o aparelho não respondeu — não há lista a mostrar. */
  reachable: boolean
  clients: IModemClient[]
}

/**
 * O que o aparelho reportou por último sobre a rede móvel.
 *
 * `rsrp`, `rsrq` e `sinr` vêm nulos hoje: o agente ainda não coleta os objetos
 * do fabricante por `ubus`, e o que existe é o CSQ. A tela mostra o que veio.
 */
export interface IModemMobile {
  at: string
  operator: string | null
  technology: string | null
  band: string | null
  csq: string | null
  rsrp: string | null
  rsrq: string | null
  sinr: string | null
  wanIp: string | null
}

/** Por onde um dispositivo chega ao modem. */
export type ModemClientLink = 'wifi' | 'ethernet'

/**
 * Que tipo de Modulocker está ligado no modem.
 *
 * É lista fechada porque decide para qual painel de controle a tela navega: um
 * tipo que ela não conhece não teria para onde levar.
 */
export type ModulockerKind = 'condo' | 'condo-evo' | 'mlsw' | 'self-storage'

/**
 * Onde um modem está instalado.
 *
 * As coordenadas são opcionais: local sem ponto some do mapa, o que é melhor do
 * que aparecer no meio do Atlântico, que é onde `0,0` cai.
 */
export interface IInstallationSite {
  id: string
  name: string
  description: string | null
  address: string | null
  latitude: string | null
  longitude: string | null
  /** Quantos modens estão neste local. Local sem nenhum é cadastro que sobrou. */
  modemCount: number
}

export interface ISaveSitePayload {
  name: string
  description?: string
  address?: string
  latitude?: string
  longitude?: string
}

/**
 * Que equipamento é o nó da topologia.
 *
 * Lista fechada porque cada tipo decide o ícone do diagrama e, no caso do
 * Modulocker, para qual painel de controle a tela navega.
 */
export type NetworkNodeKind =
  | 'modulocker'
  | 'card_machine'
  | 'ip_camera'
  | 'router'
  | 'switch'
  | 'wan_link'

/** O que o inventário de passivos acompanha. */
export type NetworkAssetKind = 'router' | 'switch' | 'access_point'

export type NetworkAssetStatus =
  | 'stock'
  | 'installed'
  | 'maintenance'
  | 'retired'

/**
 * Um nó da topologia do local.
 *
 * O `link` diz como o equipamento chega ao **pai**, e não ao modem: a câmera
 * pendurada num switch que está no cabo pode ela mesma chegar por Wi-Fi.
 *
 * `parentId` nulo é ligação direta no modem. Os filhos vêm aninhados do backend
 * — a tela não remonta a árvore.
 */
export interface INetworkNode {
  id: string
  modemId: string
  parentId: string | null
  kind: NetworkNodeKind
  /** Item do inventário, quando o nó é um passivo. */
  assetId: string | null
  name: string
  link: ModemClientLink
  /** Vai na etiqueta do equipamento. É identidade, não credencial. */
  trackingCode: string | null
  ip: string | null
  mask: string | null
  gateway: string | null
  mac: string | null
  kindLabel?: string
  modulockerKind: ModulockerKind | null
  modulockerSerial: string | null
  description: string | null
  parentPort: string | null
  uplinkPort: number | null
  portCount: number | null
  layout: IDiagramLayout | null
  children: INetworkNode[]
}

export interface IDiagramLayout {
  x: number
  y: number
  w: number
  h: number
}

export interface IDiagramText {
  id: string
  type: 'text'
  x: number
  y: number
  text: string
  size: number
  color: string
  bold: boolean
}

export interface IDiagramLine {
  id: string
  type: 'line'
  x1: number
  y1: number
  x2: number
  y2: number
  color: string
  width: number
  dash: boolean
  arrow: boolean
}

export type IDiagramAnnotation = IDiagramText | IDiagramLine

export interface IDiagram {
  modemLayout: IDiagramLayout | null
  annotations: IDiagramAnnotation[]
}

export interface ISaveTopologyNode {
  ref: string
  id?: string
  name: string
  kind: NetworkNodeKind
  link: ModemClientLink
  parentRef: string | null
  parentPort: string | null
  uplinkPort?: number | null
  portCount?: number | null
  layout?: IDiagramLayout | null
  assetId?: string
  ip?: string
  mask?: string
  gateway?: string
  mac?: string
  modulockerKind?: ModulockerKind
  modulockerSerial?: string
  description?: string
}

export interface ISaveTopologyPayload {
  modemLayout: IDiagramLayout | null
  annotations: IDiagramAnnotation[]
  nodes: ISaveTopologyNode[]
}

export interface ISaveTopologyResponse {
  topology: INetworkNode[]
  diagram: IDiagram
}

export interface ISaveNetworkNodePayload {
  name: string
  kind: NetworkNodeKind
  link: ModemClientLink
  parentId?: string
  assetId?: string
  ip?: string
  mask?: string
  gateway?: string
  mac?: string
  modulockerKind?: ModulockerKind
  modulockerSerial?: string
  description?: string
}

export interface INetworkAsset {
  id: string
  kind: NetworkAssetKind
  brand: string | null
  model: string | null
  assetTag: string | null
  serialNumber: string | null
  status: NetworkAssetStatus
  notes: string | null
  installedAt: { modemId: string; name: string } | null
}

export interface ISaveNetworkAssetPayload {
  kind: NetworkAssetKind
  brand?: string
  model?: string
  assetTag?: string
  serialNumber?: string
  status?: NetworkAssetStatus
  notes?: string
}

/** Resumo da linha do modem como a Virtueyes a vê: chip, plano, consumo e sessão. */
export interface ISimLineSummary {
  msisdn: string | null
  iccid: string | null
  imsi: string | null
  imei: string | null
  operator: string | null
  network: string | null
  status: string | null
  traffic: string | null
  online: boolean | null
  technology: string | null
  ip: string | null
  simType: string | null
  smsEnabled: boolean | null
  planMb: number | null
  planType: string | null
  product: string | null
  planValue: number | null
  consumptionMb: number | null
  consumptionPct: number | null
  balanceMb: number | null
  forecastMb: number | null
  consumptionTodayMb: number | null
  connectionsToday: number | null
  packetsToday: number | null
  lastEventAt: string | null
  sessionStartedAt: string | null
  sessionEndedAt: string | null
  activatedAt: string | null
  purchasedAt: string | null
  contractEndsAt: string | null
  name: string | null
  notes: string | null
  deviceBrand: string | null
  deviceModel: string | null
}

export interface ISimLineConnection {
  startedAt: string | null
  endedAt: string | null
  duration: string | null
  trafficMb: number | null
  uploadKb: number | null
  downloadKb: number | null
  packetsReceived: number | null
  packetsSent: number | null
  apn: string | null
  ip: string | null
  imei: string | null
  technology: string | null
  endReason: string | null
}

/** Um dia do ciclo atual: consumo acumulado; dia futuro só tem a previsão. */
export interface ISimLineCycleDay {
  day: string
  consumptionMb: number | null
  forecastMb: number | null
}

export interface ISimLineCycle {
  month: string
  consumptionMb: number | null
  planMb: number | null
  excessMb: number | null
}

/**
 * O último retrato da linha lido na Virtueyes.
 *
 * `refreshing` diz que há leitura na fila; a tela pergunta de novo enquanto for
 * `true`. `error` é a falha da última tentativa — o retrato anterior continua.
 */
export interface IModemSimLine {
  configured: boolean
  iccid: string | null
  refreshing: boolean
  fetchedAt: string | null
  attemptedAt: string | null
  error: string | null
  summary: ISimLineSummary | null
  connections: ISimLineConnection[] | null
  availability: {
    onlinePct: number | null
    offlinePct: number | null
    onlineHours: number | null
    offlineHours: number | null
    totalHours: number | null
  } | null
  cycle: ISimLineCycleDay[] | null
  cycles: ISimLineCycle[] | null
  location: {
    radio: string | null
    mcc: string | null
    mnc: string | null
    lac: string | null
    cellId: string | null
    latitude: number | null
    longitude: number | null
    at: string | null
  } | null
}

/**
 * O que o aparelho disse na última leitura ao vivo do painel.
 *
 * `reachable: false` é modem fora do broker: nada foi lido. Cada grupo vem
 * `null` quando a leitura dele falhou, e o motivo está em `errors`.
 */
export interface IModemLiveStatus {
  reachable: boolean
  readAt: string
  lastSeenAt?: string | null
  durationMs?: number
  errors?: Partial<Record<'networkInfo' | 'apn' | 'lan' | 'clients', string>>
  radio?: {
    technology: string | null
    band: string | null
    signalPct: number | null
    dbm: number | null
  } | null
  sim?: {
    operator: string | null
    /** Código do painel, como veio; o significado de cada valor não foi levantado. */
    state: string | null
    msisdn: string | null
  } | null
  wan?: {
    ip: string | null
    gateway: string | null
    netmask: string | null
    dns: string[]
    uptime: string | null
    firmware: string | null
  } | null
  apn?: {
    apn: string | null
    auth: string | null
    user: string | null
    password: string | null
    /** `null` quando o cadastro não fixa APN: vale a padrão da operadora. */
    expected: { apn: string; user: string | null; password: string | null } | null
    matches: boolean | null
  } | null
  lan?: {
    ip: string | null
    netmask: string | null
    mac: string | null
    dhcpEnabled: boolean | null
    dhcpStart: string | null
    dhcpEnd: string | null
    leaseHours: number | null
    dns: string[]
    reservations: { mac: string; ip: string }[]
  } | null
  clients?: IModemClient[] | null
}

/** Consumo móvel do período, pelos contadores do aparelho, com a série acumulada. */
export interface IModemUsageSeries extends IModemUsage {
  samples: number
  series: { at: string; rxBytesWan: number; txBytesWan: number }[]
  resetsAt: string[]
}
