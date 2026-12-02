import type { StatTone } from '@/components/common'
import type {
  IBoxRow,
  IBoxesInfo,
  IGetDevicesResponse,
  IGetStatusBoxes,
  IGetStatusModules
} from '../types'

// Estados de negócio que indicam box em manutenção.
const MAINTENANCE_STATES = ['NOT_ENROLLED', 'OUT_OF_SERVICE']

/** Achata os boxes de todos os módulos do status. */
const getAllBoxes = (status?: IGetDevicesResponse) =>
  status?.payload?.boxes?.modules?.flatMap((module) => module.boxes ?? []) ?? []

/** Conta os boxes por situação (total / disponíveis / em uso / manutenção). */
export const getBoxesInfo = (status?: IGetDevicesResponse): IBoxesInfo => {
  const allBoxes = getAllBoxes(status)

  return {
    totalBoxes: allBoxes.length,
    availableBoxes: allBoxes.filter((box) => !box.delivery).length,
    unavailableBoxes: allBoxes.filter((box) => box.delivery).length,
    inMaintenance: allBoxes.filter((box) =>
      MAINTENANCE_STATES.includes(box.businessState)
    ).length,
    aliveBoxes: allBoxes.filter((box) => box.alive).length
  }
}

/** Módulos do status (sem os boxes), para os cards de módulo. */
export const getModules = (status?: IGetDevicesResponse): IGetStatusModules[] =>
  status?.payload?.boxes?.modules ?? []

/** QOS do módulo a partir dos contadores de transmissão/recepção. */
export const handleErrorRate = (tx: number, rx: number): string => {
  if (tx === 0 && rx === 0) return '0.00%'
  return `${(((tx - rx) / tx) * 100).toFixed(2)}%`
}

/**
 * Achata os boxes de todos os módulos numa lista para o grid, anotando o número
 * do módulo (1-based) a que cada box pertence e ordenando por módulo e slot.
 */
export const getBoxRows = (status?: IGetDevicesResponse): IBoxRow[] => {
  const modules = getModules(status)
  return modules.flatMap((module, index) =>
    [...(module.boxes ?? [])]
      .sort((a, b) => a.slot - b.slot)
      .map((box) => ({ ...box, module: index + 1 }))
  )
}

// Rótulo/estilo de cada estado de negócio do box (porta do legado).
const BUSINESS_STATE: Record<string, { label: string; tone: StatTone }> = {
  AVAILABLE_TO_DELIVERY: { label: 'Disponível', tone: 'success' },
  IN_USE: { label: 'Aguardando Retirada', tone: 'warning' },
  NOT_ENROLLED: { label: 'Não Inscrito', tone: 'default' },
  OUT_OF_SERVICE: { label: 'Fora de Serviço', tone: 'error' }
}

// Rótulos abreviados usados quando a tela está em mobile.
const BUSINESS_STATE_MOBILE: Record<string, string> = {
  IN_USE: 'Ag. Retirada',
  NOT_ENROLLED: 'N. Inscrito',
  OUT_OF_SERVICE: 'Fora Serv.'
}

/**
 * @param isMobile encurta os rótulos que não cabem na grade do mobile
 * @returns rótulo e tom do estado exibido no grid; violação e bloqueio têm
 * prioridade sobre o estado de negócio
 */
export const getBoxStatus = (
  box: IGetStatusBoxes,
  isMobile = false
): { label: string; tone: StatTone } => {
  if (box.tampered) return { label: 'Violado', tone: 'error' }
  if (box.blocked) return { label: 'Bloqueado', tone: 'error' }
  const state = BUSINESS_STATE[box.businessState]
  if (!state) return { label: '-', tone: 'default' }
  const label = isMobile
    ? (BUSINESS_STATE_MOBILE[box.businessState] ?? state.label)
    : state.label
  return { ...state, label }
}

/** Estado da porta do box: violada, aberta ou fechada. */
export const getDoorStatus = (
  box: IGetStatusBoxes
): { label: string; tone: StatTone } => {
  if (box.tampered) return { label: 'Violada', tone: 'error' }
  return box.doorClosed
    ? { label: 'Fechada', tone: 'default' }
    : { label: 'Aberta', tone: 'warning' }
}

/** QOS de um box individual a partir dos seus contadores. */
export const getBoxErrorRate = (box: IGetStatusBoxes): string =>
  handleErrorRate(box.txCounter, box.rxCounter)
export * from './pending-operations'
