import type { PersistStorage, StorageValue } from 'zustand/middleware'
import { seal, unseal } from './secure-store'

const queues = new Map<string, Promise<void>>()

/**
 * @param task gravação a executar depois da anterior da mesma chave
 * @returns a promessa da fila; o `seal` é assíncrono e sem isto duas gravações
 * seguidas poderiam chegar ao `localStorage` fora de ordem
 */
const enqueue = (name: string, task: () => Promise<void>): Promise<void> => {
  const next = (queues.get(name) ?? Promise.resolve()).then(task, task)

  queues.set(name, next)

  return next
}

/**
 * @param onMissing estado a adotar quando não há nada gravado, usado para
 * aproveitar o conteúdo de stores anteriores
 * @returns storage do `persist` que cifra o estado inteiro antes de gravar; o
 * que não abrir com a chave deste browser é descartado
 */
export const encryptedStorage = <T>(
  onMissing?: () => StorageValue<T> | null,
): PersistStorage<T> => ({
  getItem: async (name) => {
    const raw = localStorage.getItem(name)

    if (!raw) return onMissing?.() ?? null

    try {
      return JSON.parse(await unseal(raw)) as StorageValue<T>
    } catch {
      localStorage.removeItem(name)
      return onMissing?.() ?? null
    }
  },
  setItem: (name, value) =>
    enqueue(name, async () => {
      try {
        localStorage.setItem(name, await seal(JSON.stringify(value)))
      } catch {
        return
      }
    }),
  removeItem: (name) => localStorage.removeItem(name),
})
