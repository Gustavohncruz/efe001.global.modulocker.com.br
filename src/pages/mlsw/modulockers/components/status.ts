import dayjs from 'dayjs'
import type { StatTone } from '@/components/common'
import type { IMlswPresence } from '../../types'

/** O serialize do ews008 devolve o nome do `EntityLifeState`, não o número. */
export const ACTIVE_STATE = 'active'

/**
 * Como a conexão lê as duas metades do `presence`.
 *
 * Colapsar tudo em online/offline esconderia justamente a diferença que decide
 * a providência: app travado com a rede boa se resolve com um reset remoto;
 * rede caída exige alguém no local.
 */
export const connectionLabel = (
  presence?: IMlswPresence
): { tone: StatTone; label: string; hint: string } => {
  if (!presence)
    return {
      tone: 'default',
      label: 'Sem informação',
      hint: 'O servidor ainda não reportou este equipamento'
    }

  if (presence.online)
    return {
      tone: 'success',
      label: 'Online',
      hint: 'No broker e com keepalive recente'
    }

  if (presence.connected && !presence.appAlive)
    return {
      tone: 'warning',
      label: 'App parado',
      hint: 'O equipamento está no broker, mas a aplicação não reporta há minutos'
    }

  if (!presence.connected && presence.appAlive)
    return {
      tone: 'warning',
      label: 'Sem broker',
      hint: 'A aplicação reportou há pouco, mas o equipamento não está conectado'
    }

  return {
    tone: 'error',
    label: 'Offline',
    hint: 'Sem broker e sem keepalive'
  }
}

/**
 * O usuário do equipamento no broker, que é pré-requisito de tudo o mais.
 *
 * Só interessa quando está apagado: sem o usuário no EMQX o equipamento não
 * conecta, e a coluna de Conexão diria "offline" sem explicar o porquê.
 */
export const emqxLabel = (synched?: boolean) =>
  synched
    ? {
        label: 'Provisionado',
        hint: 'Usuário criado no broker — o equipamento pode conectar',
        synched: true
      }
    : {
        label: 'Pendente',
        hint: 'Ainda sem usuário no broker: o equipamento não conecta enquanto a sincronização não roda',
        synched: false
      }

/**
 * Se as settings locais do equipamento conferem com as do servidor.
 *
 * Pendente não é erro: o envio é retentável e o parque é itinerante, então
 * equipamento fora do ar fica cinza até voltar. O que o ícone evita é alguém
 * editar uma setting, ver a tela salva e supor que o Modulocker já mudou.
 */
export const settingsLabel = (synched?: boolean) =>
  synched
    ? {
        label: 'Sincronizadas',
        hint: 'O equipamento confirmou as settings do servidor',
        synched: true
      }
    : {
        label: 'Pendentes',
        hint: 'O equipamento ainda não confirmou; o envio se repete até ele responder',
        synched: false
      }

export const formatDateTime = (value?: string | null) =>
  value ? dayjs(value).format('DD/MM/YYYY HH:mm:ss') : '-'

export const formatDate = (value?: string | null) =>
  value ? dayjs(value).format('DD/MM/YYYY') : '-'

/**
 * Há quanto tempo, em português.
 *
 * A conta é a que interessa na operação: a distância até agora, arredondada
 * para a unidade que a pessoa usaria para falar dela.
 */
export const relativeFromNow = (value?: string | null) => {
  if (!value) return null

  const diff = Date.now() - new Date(value).getTime()
  if (Number.isNaN(diff)) return null

  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return 'agora'
  if (minutes < 60) return `há ${minutes} min`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `há ${hours}h`

  const days = Math.floor(hours / 24)
  if (days < 30) return `há ${days}d`

  const months = Math.floor(days / 30)
  return months < 12 ? `há ${months} meses` : `há ${Math.floor(months / 12)}a`
}

/**
 * Cadastro ativo ou não.
 *
 * Inativo não some da listagem — o equipamento continua existindo, com
 * histórico —, então a linha precisa dizer em que estado ele está em vez de
 * parecer um equipamento comum que simplesmente nunca conecta.
 */
export const lifeStateLabel = (state?: string) =>
  state === ACTIVE_STATE
    ? { label: 'Ativo', active: true }
    : { label: 'Inativo', active: false }

/** Os tamanhos de box na ordem em que o equipamento os numera */
export const BOX_SIZES = ['P', 'M', 'G', 'GG', 'XG', 'C']
