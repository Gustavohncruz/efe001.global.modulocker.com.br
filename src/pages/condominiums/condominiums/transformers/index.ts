import dayjs from 'dayjs'
import type {
  ICondoCardData,
  ICondominiumCardView,
  ICondoSearchItem
} from '../../types'
import { formatCondominiumAddress } from '../../helpers'

export const CONDO_ACTIVE_STATE = 'active'

/**
 * Normaliza uma linha do POST /condo-management/search para o formato que o
 * card da listagem consome.
 *
 * O response do search pode trazer agentes e modulockers como lista completa
 * (quando o `expand` os inclui) ou apenas como contagem; aqui os dois casos
 * viram um número só, para o card não precisar saber qual formato veio.
 */
export const toCondoCardData = (item: ICondoSearchItem): ICondoCardData => ({
  ...item,
  // Sem `state` no response o cadastro é tratado como habilitado — é o mesmo
  // padrão que o backend aplica do lado do filtro.
  state: item.state ?? CONDO_ACTIVE_STATE,
  activated: item.activated ?? false,
  agentsCount: item.agentsCount ?? item.agents?.length ?? 0,
  modulockersCount: item.modulockersCount ?? item.modulockers?.length ?? 0
})

export const toCondoCardList = (items?: ICondoSearchItem[]): ICondoCardData[] =>
  (items ?? []).map(toCondoCardData)

/**
 * @param state estado do cadastro (`active`, `inactive`, ...) — não se confunde
 * com o `activated`, que é a ativação da instalação nos modulockers
 */
export const formatCondominiumStatus = (state: string): string =>
  state === CONDO_ACTIVE_STATE ? 'Ativo' : 'Inativo'

/** Converte os minutos de validade da credencial em horas. */
export const validityToHours = (validityMinutes?: number): number =>
  validityMinutes ? validityMinutes / 60 : 0

/** Rótulo de horas da validade (ex.: "12 Horas"). */
export const formatValidityHours = (hours: number): string =>
  hours ? `${hours} Hora${hours > 1 ? 's' : ''}` : ''

/**
 * Aproximação em dias da validade da credencial, espelhando a regra do legado:
 * 12h vira "½ dia", caso contrário arredonda horas/24.
 */
export const formatValidityApprox = (hours: number): string => {
  if (!hours) return 'Sem prazo de validade'
  const approx = hours === 12 ? '½' : Math.round(hours / 24)
  return `≈ ${approx} dia${hours > 35 ? 's' : ''}`
}

/**
 * @param activatedAt data de ativação da instalação (ISO do backend)
 * @returns rótulo relativo em pt-BR (ex.: "Instalado há 11 meses"); vazio sem data
 */
export const formatInstalledSince = (activatedAt?: string): string => {
  if (!activatedAt) return ''
  const date = dayjs(activatedAt)
  if (!date.isValid()) return ''

  const now = dayjs()
  const years = now.diff(date, 'year')
  if (years >= 1) return `Instalado há ${years} ano${years > 1 ? 's' : ''}`

  const months = now.diff(date, 'month')
  if (months >= 1)
    return `Instalado há ${months} ${months > 1 ? 'meses' : 'mês'}`

  const days = Math.max(0, now.diff(date, 'day'))
  if (days >= 1) return `Instalado há ${days} dia${days > 1 ? 's' : ''}`

  return 'Instalado hoje'
}

/** Monta o view-model usado em cada linha da listagem de condomínios. */
export const toCondominiumCardView = (
  condo: ICondoCardData
): ICondominiumCardView => {
  const hours = validityToHours(condo.validityMinutes)
  const agentsCount = condo.agentsCount

  return {
    id: condo.id,
    name: condo.name ?? '',
    state: condo.state,
    isActive: condo.state === CONDO_ACTIVE_STATE,
    statusLabel: formatCondominiumStatus(condo.state),
    deliveryPassword: condo.deliveryPsw || undefined,
    hasDeliveryPassword: Boolean(condo.deliveryPsw),
    hasCredentialValidity: Boolean(condo.validityMinutes),
    validityHours: hours,
    validityHoursLabel: formatValidityHours(hours),
    validityApproxLabel: formatValidityApprox(hours),
    agentsCount,
    agentsLabel: `Agente${agentsCount > 1 ? 's' : ''}`,
    // O search só devolve a coluna quando o condomínio foi salvo depois da
    // migration do opt-in; ausente vale como desligado, igual ao default.
    autoRenewLabel: condo.autoRenewExpiredDeliveries ? 'Habilitado' : '-',
    serialNumbers:
      condo.modulockers
        ?.filter((m) => m.state === 'active')
        .map((modulocker) => modulocker.serialNumber) || [],
    since: formatInstalledSince(condo.activatedAt),
    autoApproveResident: condo.autoApproveResident ? 'Automático' : 'Manual',
    address: formatCondominiumAddress(condo),
    version: condo.version as 'new' | 'legacy' | undefined
  }
}
