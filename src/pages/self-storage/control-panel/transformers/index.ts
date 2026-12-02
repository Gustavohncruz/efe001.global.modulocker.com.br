import type { StatTone } from '@/components/common'
import type {
  IGvBoxesActionResponse,
  IGvGetStatus,
  IGvHandledBox,
} from '../types'
import { BOX_BUSINESS_STATE_LABELS } from '../types'

const UNUSED_BOX_TAG = 255

const IN_USE_STATES = [
  'IN_USE_NORMAL',
  'IN_USE_WAITING_CLOSE',
  'IN_USE_LEFT_OPENNED',
  'IN_USE_WAITING_TO_CONTINUE',
]

/**
 * @returns os boxes de todos os módulos, cada um com o `address` do seu módulo,
 * sem a posição vazia (`tag` 255)
 */
export const getBoxes = (status?: IGvGetStatus): IGvHandledBox[] =>
  (status?.modules ?? [])
    .flatMap((module) =>
      (module.boxes ?? []).map((box) => ({ ...box, address: module.address }))
    )
    .filter((box) => box.tag !== UNUSED_BOX_TAG)

export const getSelectedBoxes = (
  boxes: IGvHandledBox[],
  selectedTags: number[]
) => boxes.filter((box) => selectedTags.includes(box.tag))

const hasTransaction = (box: IGvHandledBox) =>
  Boolean(box.business && Object.keys(box.business).length > 0)

/**
 * @returns cada ação só vale quando todos os selecionados estão no estado que
 * ela exige — o device recusa o lote inteiro se um box não puder recebê-la
 */
export const getBoxActionsAvailability = (selected: IGvHandledBox[]) => {
  if (!selected.length) {
    return {
      canLock: false,
      canUnlock: false,
      canCancel: false,
      canRestore: false,
    }
  }

  return {
    canLock: selected.every((box) => box.isEnrolled && !box.locked),
    canUnlock: selected.every((box) => box.isEnrolled && box.locked),
    canCancel: selected.every(hasTransaction),
    canRestore: selected.every(
      (box) => hasTransaction(box) && Boolean(box.business?.tampered)
    ),
  }
}

/**
 * @returns o `business.localId` de cada box — é o que as ações de transação
 * enviam, não o id da transação
 */
export const getTransactionIds = (selected: IGvHandledBox[]) =>
  selected
    .map((box) => box.business?.localId)
    .filter((localId): localId is string => Boolean(localId))

/**
 * @returns uma mensagem por box que o device respondeu, com o seu resultado
 */
export const getBoxActionMessages = (response?: IGvBoxesActionResponse) =>
  (response?.data?.boxes ?? [])
    .filter(({ message }) => Boolean(message))
    .map(({ box, message, result }) => ({
      text: `Box ${box}: ${message}`,
      success: result === 'Success',
    }))

export const getBoxStatus = (
  box: IGvHandledBox
): { label: string; tone: StatTone } => {
  if (box.locked) return { label: 'Bloqueado', tone: 'error' }
  if (box.business?.tampered)
    return { label: 'Transação violada', tone: 'warning' }

  const state = box.business?.bState ?? 'AVAILABLE_TO_USE'
  const label = BOX_BUSINESS_STATE_LABELS[state] ?? state

  if (state === 'AVAILABLE_TO_USE') return { label, tone: 'success' }
  if (state === 'UNENROLLED') return { label, tone: 'warning' }
  if (IN_USE_STATES.includes(state)) return { label, tone: 'primary' }
  return { label, tone: 'error' }
}
