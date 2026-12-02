import { useMemo } from 'react'
import toast from 'react-hot-toast'
import { useSelection } from '@/hooks/useSelection'
import { useServicesBoxActions } from '../services'
import {
  getBoxActionMessages,
  getBoxActionsAvailability,
  getSelectedBoxes,
  getTransactionIds
} from '../transformers'
import type { IGvBoxesActionResponse, IGvHandledBox } from '../types'

export type BoxActionKey = 'lock' | 'unlock' | 'cancel' | 'restore'

export interface BoxAction {
  key: BoxActionKey
  label: string
  color: 'error' | 'success' | 'warning' | 'primary'
  available: boolean
  title: string
  message: string
  run: () => void
}

/**
 * @param onDone chamado depois que o device respondeu, para reler o status
 * @returns a seleção de boxes e as ações em lote, cada uma `available` só
 * quando vale para todos os selecionados
 */
export const useBoxActions = (
  serialNumber: string,
  boxes: IGvHandledBox[],
  onDone: () => void
) => {
  const boxIds = useMemo(() => boxes.map((box) => String(box.tag)), [boxes])
  const { selected, count, isPlural, toggle, toggleAll, clear } =
    useSelection(boxIds)

  const selectedTags = useMemo(() => selected.map(Number), [selected])
  const selectedBoxes = useMemo(
    () => getSelectedBoxes(boxes, selectedTags),
    [boxes, selectedTags]
  )
  const { canLock, canUnlock, canCancel, canRestore } =
    getBoxActionsAvailability(selectedBoxes)

  const {
    postLockBoxes,
    postUnlockBoxes,
    postCancelTransactions,
    postRestoreTamperedRent,
    loadingBoxActions
  } = useServicesBoxActions()

  const runBoxAction = (
    request: Promise<IGvBoxesActionResponse>,
    messages: { loading: string; error: string }
  ) =>
    toast
      .promise(request, {
        ...messages,
        success: 'Solicitação enviada com sucesso!'
      })
      .then((response) => {
        getBoxActionMessages(response).forEach(({ text, success }) =>
          success ? toast.success(text) : toast.error(text)
        )
        clear()
        onDone()
      })
      .catch(() => undefined)

  const box = isPlural ? 'boxes' : 'box'
  const theBoxes = isPlural ? 'os boxes selecionados' : 'o box selecionado'
  const theTransactions = isPlural
    ? 'as transações selecionadas'
    : 'a transação selecionada'
  const transactions = getTransactionIds(selectedBoxes)

  const actions: BoxAction[] = [
    {
      key: 'lock',
      label: 'Bloquear',
      color: 'error',
      available: canLock,
      title: `Bloquear ${box}`,
      message: `Tem certeza que deseja bloquear ${theBoxes}?`,
      run: () =>
        runBoxAction(postLockBoxes({ serialNumber, boxes: selectedTags }), {
          loading: 'Bloqueando...',
          error: 'Erro ao bloquear.'
        })
    },
    {
      key: 'unlock',
      label: 'Desbloquear',
      color: 'success',
      available: canUnlock,
      title: `Desbloquear ${box}`,
      message: `Tem certeza que deseja desbloquear ${theBoxes}?`,
      run: () =>
        runBoxAction(postUnlockBoxes({ serialNumber, boxes: selectedTags }), {
          loading: 'Desbloqueando...',
          error: 'Erro ao desbloquear.'
        })
    },
    {
      key: 'cancel',
      label: 'Cancelar Transação',
      color: 'warning',
      available: canCancel,
      title: `Cancelar ${isPlural ? 'transações' : 'transação'}`,
      message: `Tem certeza que deseja cancelar ${theTransactions}?`,
      run: () =>
        runBoxAction(postCancelTransactions({ serialNumber, transactions }), {
          loading: 'Cancelando...',
          error: 'Erro ao cancelar a(s) transação(ões).'
        })
    },
    {
      key: 'restore',
      label: 'Normalizar Box',
      color: 'primary',
      available: canRestore,
      title: `Normalizar ${box}`,
      message: `Tem certeza que deseja normalizar ${theBoxes}?`,
      run: () =>
        runBoxAction(postRestoreTamperedRent({ serialNumber, transactions }), {
          loading: 'Normalizando...',
          error: 'Erro ao normalizar box(es).'
        })
    }
  ]

  return {
    selectedTags,
    selectedCount: count,
    toggleBox: toggle,
    toggleAllBoxes: toggleAll,
    boxActions: actions,
    loadingBoxActions
  }
}
