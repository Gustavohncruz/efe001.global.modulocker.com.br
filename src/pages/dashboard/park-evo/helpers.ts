import type {
  BatteryTestPoint,
  ConnectionKind,
  ParkBrokerChange,
  ParkDeviceRow,
  ParkEvoFilter,
  SimChip
} from '@/pages/dashboard/types'

interface FilterDef {
  titulo: string
  descricao: string
  matches: (device: ParkDeviceRow) => boolean
}

const CALADO_HORAS = 24

/**
 * @param keepaliveEm instante do último keepalive
 * @returns há quantas horas o device está calado; `null` sem leitura
 */
const horasCalado = (keepaliveEm: string | null): number | null => {
  if (!keepaliveEm) return null

  const em = new Date(keepaliveEm).getTime()
  if (!Number.isFinite(em)) return null

  return (Date.now() - em) / 3_600_000
}

export const PARK_EVO_FILTERS: Record<ParkEvoFilter, FilterDef> = {
  'sem-observacao': {
    titulo: 'Sem observação recente',
    descricao: 'Devices sem leitura dentro da janela do polling',
    matches: (device) => device.semObservacao
  },
  'nao-responderam': {
    titulo: 'Não responderam',
    descricao: 'Devices cuja última leitura de status falhou',
    matches: (device) => !device.semObservacao && !device.respondeu
  },
  'sem-broker': {
    titulo: 'Fora do broker',
    descricao: 'Devices sem conexão ativa no broker MQTT',
    matches: (device) => device.conectadoAoBroker === false
  },
  'sem-rede-ac': {
    titulo: 'Sem rede AC',
    descricao: 'Devices operando sem energia da rede',
    matches: (device) => device.semRedeAc === true
  },
  'sem-bateria': {
    titulo: 'Sem bateria',
    descricao: 'Devices com a bateria desconectada',
    matches: (device) => device.semBateria === true
  },
  'box-violado': {
    titulo: 'Box violado',
    descricao: 'Devices com ao menos um box em violação',
    matches: (device) => (device.boxesViolados ?? 0) > 0
  },
  'box-aberto': {
    titulo: 'Box aberto',
    descricao: 'Devices com ao menos uma porta aberta',
    matches: (device) => (device.boxesAbertos ?? 0) > 0
  },
  'falha-abertura': {
    titulo: 'Falha de abertura',
    descricao: 'Devices com alarme de falha na abertura de porta',
    matches: (device) => (device.boxesComFalhaAbertura ?? 0) > 0
  },
  'bridge-offline': {
    titulo: 'Bridge offline',
    descricao: 'Devices com ao menos uma controladora de módulo muda',
    matches: (device) => (device.modulosOffline ?? 0) > 0
  },
  'controladora-indisponivel': {
    titulo: 'Controladora indisponível',
    descricao: 'Devices que não reportaram a controladora principal',
    matches: (device) => device.controladoraIndisponivel === true
  },
  'box-offline': {
    titulo: 'Box offline',
    descricao: 'Devices com boxes cadastradas que não respondem',
    matches: (device) => (device.boxesOffline ?? 0) > 0
  },
  'com-encomenda': {
    titulo: 'Com encomenda ativa',
    descricao: 'Devices com ao menos uma encomenda em box',
    matches: (device) => (device.encomendasAtivas ?? 0) > 0
  },
  'sem-cadastro': {
    titulo: 'Sem cadastro',
    descricao: 'Devices instalados sem unidades e sem moradores',
    matches: (device) => device.unitCount === 0 && device.usersCount === 0
  },
  'disco-baixo': {
    titulo: 'Disco quase cheio',
    descricao: 'Devices com pouco espaço livre no armazenamento',
    matches: (device) => {
      const livre = storagePercent(device)
      return livre !== null && livre < 15
    }
  },
  'relogio-desviado': {
    titulo: 'Relógio desviado',
    descricao: 'Devices com a hora fora da janela aceita',
    matches: (device) =>
      device.clockSkewSeconds !== null &&
      Math.abs(device.clockSkewSeconds) > 120
  },
  'sem-hora-automatica': {
    titulo: 'Hora automática desligada',
    descricao: 'Devices que não sincronizam a hora sozinhos',
    matches: (device) => device.autoTimeEnabled === false
  },
  'barramento-ruidoso': {
    titulo: 'Barramento ruidoso',
    descricao: 'Devices com retransmissão alta na comunicação com os módulos',
    matches: (device) =>
      device.moduleMaxRxTxRatio !== null && device.moduleMaxRxTxRatio >= 5
  },
  'fonte-muda': {
    titulo: 'Fonte sem resposta',
    descricao: 'Devices cujo monitor da fonte não respondeu',
    matches: (device) => device.powerAlive === false
  },
  'app-desatualizado': {
    titulo: 'App desatualizado',
    descricao: 'Devices fora da versão publicada',
    matches: (device) => device.appDesatualizado === true
  },
  todos: {
    titulo: 'Todos os dispositivos',
    descricao: 'Parque completo',
    matches: () => true
  },
  'no-broker': {
    titulo: 'Conectados ao broker',
    descricao: 'Devices com conexão ativa no broker MQTT',
    matches: (device) => device.conectadoAoBroker === true
  },
  respondendo: {
    titulo: 'Respondendo ao polling',
    descricao: 'Devices cuja última leitura de status teve resposta',
    matches: (device) => !device.semObservacao && device.respondeu
  },
  online: {
    titulo: 'Online',
    descricao: 'Devices no broker e com keepalive dentro da janela',
    matches: (device) => device.online === true
  },
  'sem-keepalive': {
    titulo: 'Sem keepalive',
    descricao: 'Devices sem sinal de vida nos últimos 15 minutos',
    matches: (device) => device.semKeepalive === true
  },
  'no-cadastro': {
    titulo: 'Instalados no cadastro',
    descricao: 'Devices que o cadastro considera instalados',
    matches: (device) => device.noCadastro === true
  },
  'com-box-livre': {
    titulo: 'Com box livre',
    descricao: 'Devices com ao menos um box disponível para entrega',
    matches: (device) => (device.boxesDisponiveis ?? 0) > 0
  },
  'app-atualizado': {
    titulo: 'Na versão publicada',
    descricao: 'Devices rodando a versão alvo do app',
    matches: (device) => device.appDesatualizado === false
  },
  'com-reinicio-inesperado': {
    titulo: 'Reinício inesperado',
    descricao: 'Devices que reiniciaram sem reset planejado',
    matches: (device) => device.reiniciosInesperados > 0
  },
  'reinicio-instavel': {
    titulo: 'Instáveis por reinício',
    descricao: 'Devices que reiniciaram muitas vezes na janela',
    matches: (device) => device.reinicios >= 10
  },
  'bateria-sem-desfecho': {
    titulo: 'Teste de bateria sem desfecho',
    descricao: 'Devices que iniciaram teste e não registraram o resultado',
    matches: (device) => device.bateriaSemDesfecho
  },
  'bateria-reprovada': {
    titulo: 'Teste de bateria reprovado',
    descricao: 'Devices cuja bateria não passou no teste',
    matches: (device) => device.bateriaReprovada
  },
  'com-violacao-evento': {
    titulo: 'Violação registrada',
    descricao: 'Devices que emitiram evento de violação na janela',
    matches: (device) => device.violacoesEventos > 0
  },
  'update-destravado': {
    titulo: 'Atualização destravada',
    descricao: 'Devices cuja atualização precisou ser liberada',
    matches: (device) => device.updatesDestravados > 0
  },
  'relogio-zerado': {
    titulo: 'Relógio zerado',
    descricao: 'Devices que reportaram evento com data impossível',
    matches: (device) => device.relogioZerado
  },
  'acesso-tecnico': {
    titulo: 'Acesso ao menu técnico',
    descricao: 'Devices em que alguém entrou no menu de manutenção',
    matches: (device) => device.acessosTecnicos > 0
  },
  'sensor-temperatura-erro': {
    titulo: 'Sensor de temperatura com erro',
    descricao: 'Devices com falha na leitura do sensor',
    matches: (device) => device.sensorTemperaturaComErro === true
  },
  'calado-24h': {
    titulo: `Calados há mais de ${CALADO_HORAS}h`,
    descricao:
      'Devices sem keepalive há mais de um dia, ou que nunca deram sinal de vida',
    matches: (device) => {
      const horas = horasCalado(device.keepaliveEm)
      return horas === null || horas > CALADO_HORAS
    }
  },
  'mudo-com-broker': {
    titulo: 'Calados com sessão no broker',
    descricao:
      'O broker diz que estão conectados, mas o último keepalive é antigo — a divergência que a flag esconde',
    matches: (device) =>
      device.conectadoAoBroker === true &&
      (horasCalado(device.keepaliveEm) ?? Infinity) > CALADO_HORAS
  },
  'com-queda': {
    titulo: 'Com queda de conexão',
    descricao: 'Devices que perderam o broker na janela',
    matches: (device) => device.quedasConexao > 0
  }
}

/**
 * @returns percentual de disco livre; `null` quando faltou o total ou o livre
 */
export const storagePercent = (device: ParkDeviceRow): number | null => {
  if (device.storageFreeBytes === null || !device.storageTotalBytes) return null

  return (device.storageFreeBytes / device.storageTotalBytes) * 100
}

/** @param bytes tamanho absoluto; null quando o device não reportou */
export const formatBytes = (bytes: number | null): string => {
  if (bytes === null) return '-'

  const gb = bytes / 1024 ** 3
  return `${gb.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} GB`
}

export const isParkEvoFilter = (
  value: string | undefined
): value is ParkEvoFilter => !!value && value in PARK_EVO_FILTERS

export const filterDevices = (
  devices: ParkDeviceRow[],
  filtro: ParkEvoFilter
): ParkDeviceRow[] => devices.filter(PARK_EVO_FILTERS[filtro].matches)

const CONNECTION_LABELS: Record<ConnectionKind, string> = {
  ethernet: 'Ethernet',
  wifi: 'Wi-Fi',
  mobile: 'Chip',
  none: 'Sem rede'
}

export const connectionLabel = (kind: ConnectionKind | null): string =>
  kind ? CONNECTION_LABELS[kind] : 'Sem informação'

export const versionLabel = (label: string | null): string =>
  label ?? 'Sem informação'

/**
 * @param ageSeconds idade da leitura; `null` quando o device nunca respondeu
 * @returns rótulo relativo pronto para a tela
 */
export const formatAge = (ageSeconds: number | null): string => {
  if (ageSeconds === null) return '-'
  if (ageSeconds < 60) return 'agora'

  const minutos = Math.floor(ageSeconds / 60)
  if (minutos < 60) return `há ${minutos} min`

  const horas = Math.floor(minutos / 60)
  if (horas < 24) return `há ${horas} h`

  return `há ${Math.floor(horas / 24)} d`
}

export const formatDateTime = (value: string | null): string =>
  value ? new Date(value).toLocaleString('pt-BR') : '-'

export const formatVolts = (volts: number | null): string =>
  volts === null
    ? '-'
    : `${volts.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} V`

/** Recortes do parque de chips que a seção do dashboard sabe listar. */
export type ChipFiltro =
  | 'todos'
  | 'alerta'
  | 'acima80'
  | 'bloqueados'
  | 'online'
  | 'offline'
  | 'estoque'
  | 'semDado'

const CONSUMO_ALERTA_PCT = 80

const onOff = (chip: SimChip) => (chip.onOff ?? '').toLowerCase()

const criterios: Record<ChipFiltro, (chip: SimChip) => boolean> = {
  todos: () => true,
  alerta: (chip) => chip.emAlerta,
  acima80: (chip) => (chip.consumoPercentual ?? 0) >= CONSUMO_ALERTA_PCT,
  bloqueados: (chip) => (chip.trafego ?? '').toLowerCase() === 'bloqueado',
  online: (chip) => onOff(chip) === 'online',
  offline: (chip) => onOff(chip) === 'offline',
  estoque: (chip) => onOff(chip) === 'estoque',
  semDado: (chip) => chip.semDadoVeye
}

export const filtrarChips = (chips: SimChip[], filtro: ChipFiltro): SimChip[] =>
  chips.filter(criterios[filtro])

/**
 * Contagem de cada recorte, derivada da mesma lista que a tabela mostra — card
 * e lista divergirem seria pior do que qualquer um dos dois estar velho.
 */
export const resumoChips = (chips: SimChip[]): Record<ChipFiltro, number> =>
  (Object.keys(criterios) as ChipFiltro[]).reduce(
    (resumo, filtro) => ({
      ...resumo,
      [filtro]: filtrarChips(chips, filtro).length
    }),
    {} as Record<ChipFiltro, number>
  )

export type DeviceTone = 'ok' | 'atencao' | 'critico' | 'neutro'

export interface DeviceAlert {
  chave: string
  tone: Exclude<DeviceTone, 'ok' | 'neutro'>
  titulo: string
  detalhe: string
}

export interface DeviceVerdict {
  tone: DeviceTone
  titulo: string
  detalhe: string
}

const plural = (n: number, singular: string, varios: string) =>
  `${n.toLocaleString('pt-BR')} ${n === 1 ? singular : varios}`

/**
 * @param testes testes de bateria da janela, em qualquer ordem
 * @returns o teste mais recente, ou `null` sem teste
 */
export const ultimoTesteBateria = (
  testes: BatteryTestPoint[]
): BatteryTestPoint | null =>
  testes.reduce<BatteryTestPoint | null>(
    (ultimo, teste) =>
      !ultimo || new Date(teste.at) > new Date(ultimo.at) ? teste : ultimo,
    null
  )

/**
 * @param changes transições de presença no broker da janela
 * @returns quantas vezes o device saiu do broker estando conectado
 */
export const contarQuedas = (changes: ParkBrokerChange[]): number =>
  changes.filter((change) => !change.connected && change.previous !== false)
    .length

export const mvParaVolts = (mv: number | null) => (mv === null ? null : mv / 1000)

/**
 * @param device última leitura do device
 * @param ultimoTeste teste de bateria mais recente da janela
 * @returns os problemas ativos, críticos primeiro
 */
export const deviceAlerts = (
  device: ParkDeviceRow,
  ultimoTeste: BatteryTestPoint | null = null
): DeviceAlert[] => {
  const alertas: DeviceAlert[] = []
  const add = (alerta: DeviceAlert) => alertas.push(alerta)
  const confere = (filtro: ParkEvoFilter) =>
    PARK_EVO_FILTERS[filtro].matches(device)

  if (device.semRedeAc === true)
    add({
      chave: 'sem-rede-ac',
      tone: 'critico',
      titulo: 'Sem rede AC',
      detalhe: 'O equipamento está funcionando com a bateria'
    })

  if (device.semBateria === true)
    add({
      chave: 'sem-bateria',
      tone: 'critico',
      titulo: 'Bateria desconectada',
      detalhe: 'Não há reserva de energia se a rede AC cair'
    })

  if (ultimoTeste && !ultimoTeste.passed)
    add({
      chave: 'bateria-reprovada',
      tone: 'critico',
      titulo: 'Último teste de bateria reprovado',
      detalhe: `${formatVolts(mvParaVolts(ultimoTeste.minBatteryMv))} sob carga em ${formatDateTime(ultimoTeste.at)}; o mínimo é ${formatVolts(mvParaVolts(ultimoTeste.minPassMv))}`
    })

  if (confere('box-violado'))
    add({
      chave: 'box-violado',
      tone: 'critico',
      titulo: plural(
        device.boxesViolados ?? 0,
        'box violado',
        'boxes violados'
      ),
      detalhe: 'O sensor de violação está ativo'
    })

  if (confere('falha-abertura'))
    add({
      chave: 'falha-abertura',
      tone: 'critico',
      titulo: plural(
        device.boxesComFalhaAbertura ?? 0,
        'box com falha de abertura',
        'boxes com falha de abertura'
      ),
      detalhe: 'A porta não abriu quando foi comandada'
    })

  if (confere('bridge-offline'))
    add({
      chave: 'bridge-offline',
      tone: 'critico',
      titulo: plural(
        device.modulosOffline ?? 0,
        'bridge offline',
        'bridges offline'
      ),
      detalhe: 'A controladora do módulo não responde'
    })

  if (confere('controladora-indisponivel'))
    add({
      chave: 'controladora-indisponivel',
      tone: 'critico',
      titulo: 'Controladora indisponível',
      detalhe: 'A controladora principal não apareceu na última leitura'
    })

  if (confere('fonte-muda'))
    add({
      chave: 'fonte-muda',
      tone: 'critico',
      titulo: 'Fonte sem resposta',
      detalhe: 'O monitor da fonte de alimentação não respondeu'
    })

  if (confere('box-offline'))
    add({
      chave: 'box-offline',
      tone: 'atencao',
      titulo: plural(
        device.boxesOffline ?? 0,
        'box sem resposta',
        'boxes sem resposta'
      ),
      detalhe: 'Cadastrados, mas sem resposta da fechadura'
    })

  if (confere('box-aberto'))
    add({
      chave: 'box-aberto',
      tone: 'atencao',
      titulo: plural(
        device.boxesAbertos ?? 0,
        'porta aberta',
        'portas abertas'
      ),
      detalhe: 'Na última leitura'
    })

  if (confere('disco-baixo'))
    add({
      chave: 'disco-baixo',
      tone: 'atencao',
      titulo: 'Disco quase cheio',
      detalhe: `${formatBytes(device.storageFreeBytes)} livres de ${formatBytes(device.storageTotalBytes)}`
    })

  if (confere('relogio-desviado'))
    add({
      chave: 'relogio-desviado',
      tone: 'atencao',
      titulo: 'Relógio desviado',
      detalhe: `${formatSkew(device.clockSkewSeconds)} em relação ao servidor`
    })

  if (confere('sem-hora-automatica'))
    add({
      chave: 'sem-hora-automatica',
      tone: 'atencao',
      titulo: 'Hora automática desligada',
      detalhe: 'O relógio não se corrige sozinho'
    })

  if (confere('barramento-ruidoso'))
    add({
      chave: 'barramento-ruidoso',
      tone: 'atencao',
      titulo: 'Barramento ruidoso',
      detalhe: `Retransmissão de ${formatRatio(device.moduleMaxRxTxRatio)} na comunicação com os módulos`
    })

  if (confere('sensor-temperatura-erro'))
    add({
      chave: 'sensor-temperatura-erro',
      tone: 'atencao',
      titulo: 'Sensor de temperatura com erro',
      detalhe: 'A leitura de temperatura falhou'
    })

  return alertas.sort((a, b) =>
    a.tone === b.tone ? 0 : a.tone === 'critico' ? -1 : 1
  )
}

/**
 * @param device última leitura do device
 * @param alertas problemas ativos, de `deviceAlerts`
 * @returns o estado geral, priorizando a comunicação sobre o hardware
 */
export const deviceVerdict = (
  device: ParkDeviceRow,
  alertas: DeviceAlert[]
): DeviceVerdict => {
  if (device.semObservacao)
    return {
      tone: 'critico',
      titulo:
        device.ageSeconds === null
          ? 'Nunca respondeu'
          : `Sem leitura ${formatAge(device.ageSeconds)}`,
      detalhe: 'O polling não obteve leitura dentro da janela esperada'
    }

  if (device.conectadoAoBroker === false)
    return {
      tone: 'critico',
      titulo: 'Fora do broker',
      detalhe: 'Sem sessão MQTT: os comandos não chegam ao equipamento'
    }

  if (device.online === false)
    return {
      tone: 'atencao',
      titulo: 'No broker, mas sem sinal de vida',
      detalhe: 'A sessão está aberta e o keepalive está atrasado'
    }

  if (!device.respondeu)
    return {
      tone: 'atencao',
      titulo: 'A última leitura falhou',
      detalhe: 'O equipamento está conectado, mas não respondeu ao status'
    }

  const criticos = alertas.filter((alerta) => alerta.tone === 'critico').length

  if (alertas.length)
    return {
      tone: criticos ? 'critico' : 'atencao',
      titulo: `Operando com ${plural(alertas.length, 'alerta', 'alertas')}`,
      detalhe: 'Conectado e respondendo; veja os alertas abaixo'
    }

  return {
    tone: 'ok',
    titulo: 'Operando normalmente',
    detalhe: 'Conectado, respondendo e sem alerta na última leitura'
  }
}

/** @param seconds diferença do relógio do device para o servidor */
export const formatSkew = (seconds: number | null): string =>
  seconds === null
    ? '-'
    : `${seconds > 0 ? '+' : ''}${seconds.toLocaleString('pt-BR')} s`

/** @param ratio razão rx/tx do pior módulo; 1 é sem retransmissão */
export const formatRatio = (ratio: number | null): string =>
  ratio === null
    ? '-'
    : `${ratio.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}×`

/**
 * @param value instante ISO
 * @returns idade relativa ("há 3 min"); `-` sem instante
 */
export const formatSince = (value: string | null): string =>
  value ? formatAge((Date.now() - new Date(value).getTime()) / 1000) : '-'

/**
 * @param seconds duração em segundos
 * @returns rótulo curto ("42 min", "3 h 5 min", "2 d 4 h"); `-` sem duração
 */
export const formatDuration = (seconds: number | null): string => {
  if (seconds === null || !Number.isFinite(seconds) || seconds < 0) return '-'
  if (seconds < 60) return `${Math.round(seconds)} s`

  const minutos = Math.floor(seconds / 60)
  if (minutos < 60) return `${minutos} min`

  const horas = Math.floor(minutos / 60)
  if (horas < 48)
    return minutos % 60 ? `${horas} h ${minutos % 60} min` : `${horas} h`

  return horas % 24
    ? `${Math.floor(horas / 24)} d ${horas % 24} h`
    : `${Math.floor(horas / 24)} d`
}

export interface BrokerHistoryRow {
  occurredAt: string
  connected: boolean
  durationSeconds: number | null
  atual: boolean
}

/**
 * @param changes transições de presença no broker, da mais antiga à mais recente
 * @param agora instante de referência para o estado que ainda vale
 * @returns as transições da mais recente à mais antiga, com quanto cada estado durou
 */
export const brokerHistory = (
  changes: ParkBrokerChange[],
  agora = Date.now()
): BrokerHistoryRow[] =>
  changes
    .map((change, index) => {
      const proxima = changes[index + 1]
      return {
        occurredAt: change.occurredAt,
        connected: change.connected,
        durationSeconds: proxima
          ? proxima.durationSeconds
          : (agora - new Date(change.occurredAt).getTime()) / 1000,
        atual: !proxima
      }
    })
    .reverse()

export type BoxStatus =
  | 'livre'
  | 'ocupado'
  | 'aberto'
  | 'violado'
  | 'offline'
  | 'indisponivel'

export interface StatusBox {
  tag: number
  size: string
  alive: boolean
  enrolled: boolean
  blocked: boolean
  tampered: boolean
  doorClosed: boolean
  businessState: string
}

export const BOX_STATUS_LABEL: Record<BoxStatus, string> = {
  livre: 'Livre',
  ocupado: 'Com encomenda',
  aberto: 'Porta aberta',
  violado: 'Violado',
  offline: 'Offline',
  indisponivel: 'Indisponível'
}

/**
 * @param box box da última leitura de status
 * @returns o estado do box, do mais grave ao mais comum
 */
export const boxStatus = (box: StatusBox): BoxStatus => {
  if (box.tampered) return 'violado'
  if (box.enrolled && !box.alive) return 'offline'
  if (box.doorClosed === false) return 'aberto'
  if (box.businessState === 'IN_USE') return 'ocupado'
  if (box.businessState === 'AVAILABLE_TO_DELIVERY' && !box.blocked)
    return 'livre'
  return 'indisponivel'
}

/**
 * @param value leitura textual do equipamento ("13,91V", "52mA", "UNKNOWN")
 * @returns o número lido; `null` quando o equipamento não informou
 */
export const parseReading = (value: unknown): number | null => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value !== 'string') return null

  const numero = Number(value.replace(',', '.').replace(/[^\d.-]/g, ''))
  return value.trim() && /\d/.test(value) && Number.isFinite(numero)
    ? numero
    : null
}

interface ModuloCadastrado {
  slot: number
  boxes?: { tag: number; slot: number; size: string }[]
}

/**
 * @param modules módulos do cadastro do Modulocker
 * @returns o número de cada box no desenho, por tag; o controle fica de fora
 */
export const numeroPorTag = (
  modules: ModuloCadastrado[]
): Map<number, number> => {
  const mapa = new Map<number, number>()
  let numero = 1
  for (const modulo of [...modules].sort((a, b) => a.slot - b.slot)) {
    for (const box of [...(modulo.boxes ?? [])].sort(
      (a, b) => a.slot - b.slot
    )) {
      if (box.tag === 65535 || box.size === 'C') continue
      mapa.set(box.tag, numero++)
    }
  }
  return mapa
}

type Secao = Record<string, unknown> | undefined

const texto = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value.trim() : null

const inteiro = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null

const KINDS: ConnectionKind[] = ['ethernet', 'wifi', 'mobile', 'none']

export interface EquipamentoRede {
  kind: ConnectionKind | null
  networkType: string | null
  carrier: string | null
  iccid: string | null
  simState: string | null
  signalDbm: number | null
  ssid: string | null
  bssid: string | null
  ipAddress: string | null
  macAddress: string | null
  interfaceName: string | null
  gateway: string | null
  dns: string[]
}

export interface Equipamento {
  apk: string | null
  banco: number | null
  android: { versao: string | null; sdk: number | null; build: string | null }
  hardware: {
    fabricante: string | null
    modelo: string | null
    placa: string | null
    produto: string | null
    arquitetura: string | null
    buildNumber: string | null
  }
  controladora: {
    presente: boolean
    versao: string | null
    placa: string | null
    build: number | null
  }
  fonte: { presente: boolean; versao: string | null; slot: string | null }
  rede: EquipamentoRede | null
  camera: {
    rockchip: boolean
    ativa: boolean
    quantidade: number | null
    ativaId: string | null
    preview: boolean
    estabilizada: boolean
  } | null
}

/**
 * @param payload payload da última leitura de status do equipamento
 * @returns versões, hardware, rede e câmera como o equipamento informou;
 * `rede` e `camera` ficam nulas quando o APK não publica a seção
 */
export const equipamentoDoStatus = (
  payload: Record<string, unknown> | undefined
): Equipamento => {
  const info = payload?.info as Secao
  const android = payload?.android as Secao
  const controller = payload?.controller as Secao
  const firmware = (payload?.power as Secao)?.firmware as Secao
  const network = payload?.network as Secao
  const camera = payload?.camera as Secao
  const kind = texto(network?.kind) as ConnectionKind | null

  return {
    apk: texto(info?.version) ?? texto(payload?.version),
    banco: inteiro(info?.dbVersion),
    android: {
      versao: texto(android?.androidVersion),
      sdk: inteiro(android?.sdkVersion),
      build: texto(android?.buildDate)
    },
    hardware: {
      fabricante: texto(android?.deviceManufacturer),
      modelo: texto(android?.deviceModel),
      placa: texto(android?.board) ?? texto(android?.hardware),
      produto: texto(android?.product),
      arquitetura: texto(android?.processorArchitecture),
      buildNumber: texto(android?.buildNumber)
    },
    controladora: {
      presente: controller?.present === true,
      versao: texto(controller?.version),
      placa: texto(controller?.board),
      build: inteiro(controller?.build) || null
    },
    fonte: {
      presente: firmware?.present === true,
      versao: texto(firmware?.version),
      slot: texto(firmware?.slot)
    },
    rede: network
      ? {
          kind: kind && KINDS.includes(kind) ? kind : null,
          networkType: texto(network.networkType),
          carrier: texto(network.carrier),
          iccid: texto(network.iccid),
          simState: texto(network.simState),
          signalDbm: inteiro(network.signalDbm),
          ssid: texto(network.ssid),
          bssid: texto(network.bssid),
          ipAddress: texto(network.ipAddress),
          macAddress: texto(network.macAddress),
          interfaceName: texto(network.interfaceName),
          gateway: texto(network.gateway),
          dns: Array.isArray(network.dns)
            ? network.dns.filter((item): item is string => !!texto(item))
            : []
        }
      : null,
    camera: camera
      ? {
          rockchip: camera.isRockchip === true,
          ativa: camera.isActive === true,
          quantidade: inteiro(camera.cameraCount),
          ativaId: texto(camera.activeCameraId),
          preview: camera.hasPreviewFrame === true,
          estabilizada: camera.isPreviewStabilized === true
        }
      : null
  }
}

/**
 * @param rede seção de rede do status
 * @returns o resumo da conexão em uma linha: operadora e SIM no chip, rede e
 * IP no Wi-Fi, IP no cabo
 */
export const resumoRede = (rede: EquipamentoRede): string => {
  const partes =
    rede.kind === 'mobile'
      ? [
          rede.carrier,
          rede.networkType,
          rede.iccid ? `SIM ${rede.iccid}` : null
        ]
      : rede.kind === 'wifi'
        ? [rede.ssid, rede.ipAddress]
        : [rede.ipAddress, rede.interfaceName]
  return partes.filter(Boolean).join(' · ')
}
