import { create } from 'zustand'
import { isConfirmedBy } from '../transformers/pending-operations'
import type {
  IGetDevicesResponse,
  IPendingOperation,
  IPendingOutcome,
  PendingKind
} from '../types'

/**
 * Atrasos, contados do aceite do dispositivo, das leituras de status que
 * tentam confirmar a ação. Cada leitura é uma RPC ao tablet; depois da última
 * não há outra, e a pendência espera o teto.
 */
export const PENDING_REFRESH_DELAYS_MS = [5_000, 20_000, 60_000] as const

/** Intervalo da checagem local do teto; não pede leitura ao dispositivo. */
export const PENDING_EXPIRY_CHECK_INTERVAL_MS = 10_000

/** Teto, a partir do disparo, para a leitura confirmar a ação. */
export const PENDING_CONFIRMATION_TIMEOUT_MS = 5 * 60_000

const operationKey = (serialNumber: string, tag: number) =>
  `${serialNumber}:${tag}`

interface PendingOperationsState {
  /** Operações por `serial:tag`; vivem só na sessão (sem persist). */
  operations: Record<string, IPendingOperation>
  /** Muda a cada ação aceita pelo dispositivo, para pedir a leitura na hora. */
  acceptedAt: number
  /** Registra as tags como `running` e devolve o instante do disparo. */
  start: (serialNumber: string, tags: number[], kind: PendingKind) => number
  /** Aplica o desfecho da chamada às operações daquele disparo. */
  resolve: (
    serialNumber: string,
    startedAt: number,
    outcomes: IPendingOutcome[]
  ) => void
  /** Remove as operações que a leitura confirmou. */
  confirm: (serialNumber: string, status?: IGetDevicesResponse) => void
  /** Pendências que passaram do teto viram `unconfirmed`. */
  expire: (now: number) => void
  /** Descarta os selos de falha e de sem confirmação do dispositivo. */
  dismissSettled: (serialNumber: string) => void
}

export const pendingOperationsStore = create<PendingOperationsState>(
  (set, get) => ({
    operations: {},
    acceptedAt: 0,
    start: (serialNumber, tags, kind) => {
      const startedAt = Date.now()
      const operations = { ...get().operations }
      tags.forEach((tag) => {
        operations[operationKey(serialNumber, tag)] = {
          serialNumber,
          tag,
          kind,
          startedAt,
          phase: 'running'
        }
      })
      set({ operations })
      return startedAt
    },
    resolve: (serialNumber, startedAt, outcomes) => {
      const operations = { ...get().operations }
      let accepted = false

      outcomes.forEach(({ tag, ok, message }) => {
        const key = operationKey(serialNumber, tag)
        const current = operations[key]
        // Um disparo mais novo no mesmo box já tomou o lugar deste.
        if (!current || current.startedAt !== startedAt) return

        accepted ||= ok
        operations[key] = ok
          ? { ...current, phase: 'pending', message: undefined }
          : { ...current, phase: 'failed', message }
      })

      set(accepted ? { operations, acceptedAt: Date.now() } : { operations })
    },
    confirm: (serialNumber, status) => {
      const entries = Object.entries(get().operations)
      const remaining = entries.filter(
        ([, operation]) =>
          operation.serialNumber !== serialNumber ||
          (operation.phase !== 'pending' &&
            operation.phase !== 'unconfirmed') ||
          !isConfirmedBy(operation, status)
      )
      if (remaining.length !== entries.length) {
        set({ operations: Object.fromEntries(remaining) })
      }
    },
    expire: (now) => {
      const entries = Object.entries(get().operations)
      let changed = false
      const next = entries.map(([key, operation]) => {
        if (
          operation.phase !== 'pending' ||
          now - operation.startedAt < PENDING_CONFIRMATION_TIMEOUT_MS
        ) {
          return [key, operation] as const
        }
        changed = true
        return [key, { ...operation, phase: 'unconfirmed' as const }] as const
      })
      if (changed) set({ operations: Object.fromEntries(next) })
    },
    dismissSettled: (serialNumber) => {
      const entries = Object.entries(get().operations)
      const remaining = entries.filter(
        ([, operation]) =>
          operation.serialNumber !== serialNumber ||
          (operation.phase !== 'failed' && operation.phase !== 'unconfirmed')
      )
      if (remaining.length !== entries.length) {
        set({ operations: Object.fromEntries(remaining) })
      }
    }
  })
)

/**
 * @returns as operações do dispositivo por tag. O seletor devolve o mapa
 * inteiro (referência estável entre mudanças) e o filtro roda no componente.
 */
export const usePendingOperations = (
  serialNumber?: string
): Map<number, IPendingOperation> => {
  const operations = pendingOperationsStore((state) => state.operations)
  return new Map(
    Object.values(operations)
      .filter((operation) => operation.serialNumber === serialNumber)
      .map((operation) => [operation.tag, operation])
  )
}
