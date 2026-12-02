import dayjs from 'dayjs'
import type { StatTone } from '@/components/common'
import type { IModemPresence } from '../../types'

/**
 * Como a conexão lê as duas metades do `presence`.
 *
 * Colapsar em online/offline esconderia a diferença que decide a providência:
 * aparelho no broker sem keepalive é agente travado, que um comando remoto
 * resolve; sem broker é link caído, e o modem está atrás de CGNAT — ninguém
 * alcança ele de fora para investigar.
 *
 * O mesmo raciocínio da tela do MLSW, com os nomes deste produto.
 */
export const connectionLabel = (
  presence?: IModemPresence
): { tone: StatTone; label: string; hint: string } => {
  if (!presence)
    return {
      tone: 'default',
      label: 'Sem informação',
      hint: 'O servidor ainda não reportou este modem'
    }

  if (presence.online)
    return {
      tone: 'success',
      label: 'Online',
      hint: 'No broker e com keepalive recente'
    }

  if (presence.connected && !presence.keepaliveFresh)
    return {
      tone: 'warning',
      label: 'Agente parado',
      hint: 'O modem está no broker, mas o agente não reporta há minutos'
    }

  if (!presence.connected && presence.keepaliveFresh)
    return {
      tone: 'warning',
      label: 'Sem broker',
      hint: 'O agente reportou há pouco, mas o modem não está conectado ao broker'
    }

  return {
    tone: 'error',
    label: 'Offline',
    hint: 'Sem broker e sem keepalive'
  }
}

/**
 * O usuário do modem no broker, que é pré-requisito de tudo o mais.
 *
 * Só interessa quando está apagado: sem o usuário no EMQX o aparelho não
 * conecta, e a coluna de Conexão diria "offline" sem explicar o porquê.
 */
export const emqxLabel = (synched?: boolean) =>
  synched
    ? {
        label: 'Provisionado',
        hint: 'Usuário criado no broker — o modem pode conectar',
        synched: true
      }
    : {
        label: 'Pendente',
        hint: 'Ainda sem usuário no broker: o modem não conecta enquanto a sincronização não roda',
        synched: false
      }

/**
 * O aparelho confirmou que aplicou as settings que baixou na bancada.
 *
 * Pendente aqui com a conexão boa é o caso curioso: o modem conectou, mas não
 * chamou o confirm — normalmente agente de versão antiga.
 */
export const settingsLabel = (confirmed?: boolean) =>
  confirmed
    ? {
        label: 'Aplicadas',
        hint: 'O modem confirmou que aplicou a configuração do provisionamento',
        confirmed: true
      }
    : {
        label: 'Pendentes',
        hint: 'O modem ainda não confirmou a configuração baixada na bancada',
        confirmed: false
      }

/**
 * Tempo relativo em português.
 *
 * O dayjs do projeto roda em inglês, e "ago" no meio de uma tela em português é
 * ruído. Mesma solução da tela do MLSW.
 */
export const relativeFromNow = (value?: string | null): string => {
  if (!value) return 'Nunca visto'

  const then = dayjs(value)
  if (!then.isValid()) return '-'

  const seconds = dayjs().diff(then, 'second')

  if (seconds < 60) return 'agora'
  if (seconds < 3600) return `há ${Math.floor(seconds / 60)} min`
  if (seconds < 86400) return `há ${Math.floor(seconds / 3600)}h`
  if (seconds < 2592000) return `há ${Math.floor(seconds / 86400)}d`
  if (seconds < 31536000) return `há ${Math.floor(seconds / 2592000)} meses`

  return `há ${Math.floor(seconds / 31536000)}a`
}

/** Data completa, para o tooltip onde o relativo não basta. */
export const formatDateTime = (value?: string | null): string =>
  value ? dayjs(value).format('DD/MM/YYYY HH:mm') : '-'

/**
 * Bytes em unidade legível, base 1024.
 *
 * O plano de dados é vendido em GB e é assim que a operação pensa no consumo, então
 * a escala vai até TB e para por aí — um CPE 4G não chega perto disso num mês.
 */
export const formatBytes = (value?: number | null): string => {
  if (value == null || !Number.isFinite(value)) return '-'
  if (value < 1024) return `${value} B`

  const units = ['KB', 'MB', 'GB', 'TB']
  let size = value / 1024
  let unit = 0

  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024
    unit++
  }

  // Uma casa decimal abaixo de 10 (3,4 GB diz mais que 3 GB); acima disso, inteiro.
  return `${size < 10 ? size.toFixed(1) : Math.round(size)} ${units[unit]}`
}
