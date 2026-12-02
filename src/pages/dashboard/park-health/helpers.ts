import dayjs from 'dayjs'
import { ParkConnection, ParkHealthState } from './types'
import type {
  ParkHealthDevice,
  ParkHealthSummary,
  ParkInventoryItem
} from './types'
import type { IWppKpiFreshness } from '@/pages/whatsapp/types'

/** Severidade usada para cor e ordenação. */
export type ParkSeverity = 'critico' | 'atencao' | 'ok'

const SEVERIDADE: Record<ParkHealthState, ParkSeverity> = {
  [ParkHealthState.semResposta]: 'critico',
  [ParkHealthState.controladoraMuda]: 'critico',
  [ParkHealthState.todasBridgesOffline]: 'critico',
  [ParkHealthState.bridgeParcial]: 'atencao',
  [ParkHealthState.ok]: 'ok'
}

const ROTULO: Record<ParkHealthState, string> = {
  [ParkHealthState.semResposta]: 'Sem comunicação',
  [ParkHealthState.controladoraMuda]: 'Controladora muda',
  [ParkHealthState.todasBridgesOffline]: 'Todas offline',
  [ParkHealthState.bridgeParcial]: 'Bridge parcial',
  [ParkHealthState.ok]: 'Operacional'
}

/**
 * Explicação em uma linha do que está acontecendo. Evita que o operador
 * precise decorar o significado dos estados.
 */
const DETALHE: Record<ParkHealthState, string> = {
  [ParkHealthState.semResposta]: 'O device não respondeu ao comando de status',
  [ParkHealthState.controladoraMuda]:
    'A controladora respondeu sem listar nenhuma bridge',
  [ParkHealthState.todasBridgesOffline]: 'Nenhuma bridge está respondendo',
  [ParkHealthState.bridgeParcial]: 'Parte das bridges não está respondendo',
  [ParkHealthState.ok]: 'Todas as bridges online'
}

export const severidadeDoEstado = (estado: ParkHealthState): ParkSeverity =>
  SEVERIDADE[estado] ?? 'ok'

export const rotuloDoEstado = (estado: ParkHealthState): string =>
  ROTULO[estado] ?? estado

export const detalheDoEstado = (estado: ParkHealthState): string =>
  DETALHE[estado] ?? ''

/**
 * Token de cor do tema (`theme.text.*`) correspondente à severidade.
 * Resolver a cor real fica com o componente, que tem acesso ao `useTheme`.
 */
export const corDaSeveridade = (
  severidade: ParkSeverity
): 'error' | 'warning' | 'success' =>
  severidade === 'critico'
    ? 'error'
    : severidade === 'atencao'
      ? 'warning'
      : 'success'

const ROTULO_CONEXAO: Record<string, string> = {
  [ParkConnection.ethernet]: 'Ethernet',
  [ParkConnection.wifi]: 'WiFi',
  [ParkConnection.mobile]: 'Mobile',
  [ParkConnection.indefinido]: 'Indefinido',
  semResposta: 'Sem resposta'
}

export const rotuloDaConexao = (conexao: string): string =>
  ROTULO_CONEXAO[conexao] ?? conexao

export const normalizarBusca = (texto?: string | null): string =>
  (texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()

/**
 * @param termo termo já passado por `normalizarBusca`
 * @returns se algum campo exibido na tabela de inventário contém o termo
 */
export const inventarioContem = (
  item: ParkInventoryItem,
  termo: string
): boolean =>
  [
    item.description,
    item.serialNumber,
    item.versao,
    item.conexao && rotuloDaConexao(item.conexao),
    item.operadora
  ].some((campo) => normalizarBusca(campo).includes(termo))

/**
 * Duração compacta desde uma data — "há 3d 21h", "há 14min".
 * Usado para responder "desde quando está offline".
 */
export const desdeQuando = (iso?: string | null): string => {
  if (!iso) return '—'

  const inicio = dayjs(iso)
  if (!inicio.isValid()) return '—'

  const minutos = dayjs().diff(inicio, 'minute')

  if (minutos < 1) return 'agora'
  if (minutos < 60) return `há ${minutos}min`

  const horas = Math.floor(minutos / 60)
  if (horas < 24) return `há ${horas}h ${minutos % 60}min`

  const dias = Math.floor(horas / 24)
  return `há ${dias}d ${horas % 24}h`
}

export const dataHora = (iso?: string | null): string =>
  iso && dayjs(iso).isValid() ? dayjs(iso).format('DD/MM HH:mm') : '—'

/** Teto de frescor assumido quando o backend não informa a janela de polling. */
const TETO_FRESCOR_MIN_PADRAO = 15

/**
 * Parque atrasado — regra do aviso de frescor do cabeçalho.
 *
 * A flag `stale` do backend sozinha não sustenta o aviso: qualquer valor não
 * booleano que chegue no JSON (`"false"`, `0`, `null`) passa pelo `&&` do JSX,
 * e uma flag grudada em `true` deixa o aviso permanente logo ao lado de um
 * "atualizado agora" — dois textos se contradizendo no mesmo cabeçalho.
 *
 * Por isso o atraso é decidido pela idade do próprio snapshot, que é dado
 * verificável: abaixo do teto de frescor não há atraso a anunciar. A flag do
 * backend só volta a valer quando `computedAt` não é uma data utilizável.
 */
export const parqueAtrasado = (summary?: ParkHealthSummary): boolean => {
  if (!summary) return false

  const computado = dayjs(summary.computedAt)
  if (!computado.isValid()) return summary.stale === true

  const teto = summary.polling?.janelaMinutos || TETO_FRESCOR_MIN_PADRAO

  return dayjs().diff(computado, 'minute') >= teto
}

/** Ordena o mais antigo primeiro: quem está com problema há mais tempo aparece no topo. */
export const porMaisAntigo = (
  a: ParkHealthDevice,
  b: ParkHealthDevice
): number => dayjs(a.desde).valueOf() - dayjs(b.desde).valueOf()

/**
 * Modulocker com qualquer pendência operacional.
 *
 * Deliberadamente mais amplo que o estado das bridges: um modulocker pode estar
 * com todas as bridges online e ainda assim ter box em falha de abertura, porta
 * aberta, violação ou estar sem energia.
 */
export const temPendencia = (device: ParkHealthDevice): boolean =>
  device.estado !== ParkHealthState.ok ||
  device.boxesFalhaAbertura > 0 ||
  device.portasAbertasIndevidas > 0 ||
  device.boxesViolados > 0 ||
  device.tamperAtivo ||
  device.redeAc === false ||
  device.bateria === false ||
  device.healthIssues.length > 0 ||
  device.naoRespondeuPolling

/**
 * Modulocker com ao menos uma bridge fora — mesmo predicado que alimenta
 * `bridges.modulockersComOffline` no resumo.
 *
 * Existe para a listagem de afetados usar a **mesma** regra do KPI: o endpoint
 * `/issues/bridges` devolve tudo que o subsistema tem de errado (inclusive
 * controladora muda e device sem resposta, que não têm bridge alguma listada e
 * portanto não entram na contagem do card).
 */
export const temBridgeOffline = (device: ParkHealthDevice): boolean =>
  device.bridgesOffline > 0

/** Resumo textual das pendências de um modulocker, para a coluna de problemas. */
export const resumoPendencias = (device: ParkHealthDevice): string[] => {
  const itens: string[] = []

  if (device.estado !== ParkHealthState.ok)
    itens.push(rotuloDoEstado(device.estado))
  if (device.boxesFalhaAbertura)
    itens.push(`${device.boxesFalhaAbertura} falha na abertura`)
  if (device.portasAbertasIndevidas)
    itens.push(`${device.portasAbertasIndevidas} porta aberta`)
  if (device.boxesViolados) itens.push(`${device.boxesViolados} violado`)
  if (device.tamperAtivo) itens.push('tamper')
  if (device.redeAc === false) itens.push('sem rede AC')
  if (device.bateria === false) itens.push('sem bateria')
  if (device.healthIssues.length)
    itens.push(`${device.healthIssues.length} diagnóstico`)
  if (device.naoRespondeuPolling) itens.push('sem resposta ao polling')

  return itens
}

/**
 * Distribuição de severidade do parque, para os chips do cabeçalho.
 */
export const contarSeveridades = (estados: Record<string, number>) => {
  const conta = (estado: ParkHealthState) => estados?.[estado] ?? 0

  return {
    critico:
      conta(ParkHealthState.semResposta) +
      conta(ParkHealthState.controladoraMuda) +
      conta(ParkHealthState.todasBridgesOffline),
    atencao: conta(ParkHealthState.bridgeParcial),
    ok: conta(ParkHealthState.ok)
  }
}

/** Segmentos numéricos de uma versão `major.minor.patch.build`. */
const segmentos = (versao: string): number[] =>
  versao.split('.').map((parte) => Number.parseInt(parte, 10) || 0)

/** Compara versões segmento a segmento: -1 se `a` < `b`, 1 se maior, 0 se igual. */
export const compararVersoes = (a: string, b: string): number => {
  const sa = segmentos(a)
  const sb = segmentos(b)

  for (let i = 0; i < Math.max(sa.length, sb.length); i += 1) {
    const da = sa[i] ?? 0
    const db = sb[i] ?? 0

    if (da !== db) return da < db ? -1 : 1
  }

  return 0
}

/** Linha de versão — `major.minor`. */
const linhaDeVersao = (versao: string): string =>
  versao.split('.').slice(0, 2).join('.')

/**
 * Maior versão presente no parque.
 *
 * O backend devolve `versoes` ordenado por frequência, não por número — a mais
 * comum costuma ser a mais antiga, justamente porque ainda não foi atualizada.
 */
export const versaoMaisRecente = (
  versoes: Array<{ versao: string; total: number }>
): string =>
  (versoes ?? []).reduce(
    (maior, { versao }) =>
      !maior || compararVersoes(versao, maior) > 0 ? versao : maior,
    ''
  )

/**
 * Versão atrasada: está numa linha `major.minor` **anterior** à mais recente
 * do parque.
 *
 * A comparação é por linha, e não por versão exata, porque diferença de build
 * dentro da mesma linha não é atraso operacional — marcar por versão exata
 * acenderia o alerta para quase todo o parque.
 */
export const versaoAtrasada = (
  versao: string,
  versoes: Array<{ versao: string; total: number }>
): boolean => {
  const recente = versaoMaisRecente(versoes)
  if (!recente) return false

  return compararVersoes(linhaDeVersao(versao), linhaDeVersao(recente)) < 0
}

const WPP_PROJECAO_PARADA_MIN = 10

/**
 * @param freshness frescor do read-model devolvido junto dos KPIs
 * @param agora referência de tempo, para teste
 * @returns texto do badge da seção e se ele deve ser pintado como alerta
 */
export const frescorWpp = (
  freshness?: IWppKpiFreshness,
  agora = dayjs()
): { texto?: string; alerta: boolean } => {
  if (!freshness) return { alerta: false }

  if (!freshness.backfillDone) {
    return { texto: 'carga inicial em andamento', alerta: true }
  }

  const ultimoTick = dayjs(freshness.lastRunAt)

  if (!freshness.lastRunAt || !ultimoTick.isValid()) {
    return { texto: 'projeção sem execução registrada', alerta: true }
  }

  if (agora.diff(ultimoTick, 'minute') >= WPP_PROJECAO_PARADA_MIN) {
    return {
      texto: `projeção parada · ${desdeQuando(freshness.lastRunAt)}`,
      alerta: true
    }
  }

  return {
    texto: freshness.projectedUntil
      ? `dados até ${dataHora(freshness.projectedUntil)}`
      : undefined,
    alerta: false
  }
}
