import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import type { RetriggerResult } from '@/pages/dashboard/types'
import { humanizeError } from './humanize'

export const REFUSAL_TTL_MS = 60_000

const without = <T>(record: Record<string, T>, ids: string[]) => {
  const next = { ...record }
  ids.forEach((id) => delete next[id])
  return next
}

export interface ItemActionTexts {
  /** Toast enquanto o pedido roda. */
  loading: string
  /** Motivo quando o servidor recusa sem mensagem. */
  refused: string
  /** Toast quando o pedido inteiro falha sem mensagem. */
  failure: string
  /** Toast de um item aceito. */
  successOne: (result: RetriggerResult) => string
  /** Toast do lote com ao menos um item aceito. */
  successMany: (accepted: RetriggerResult[], total: number) => string
  /** Toast do lote em que nenhum item foi aceito. */
  noneAccepted: string
}

/**
 * Ação do servidor sobre itens da listagem, para um item ou um lote no mesmo
 * pedido; a recusa volta por item.
 *
 * @param action mutação que recebe os ids e devolve o resultado por item
 * @param refresh revalida a listagem depois de cada tentativa
 * @param texts textos dos toasts
 * @returns `refused` com o motivo da recusa por id (some após `REFUSAL_TTL_MS`),
 * `isRunning` por linha, `busy` enquanto algum pedido roda e `run`, que
 * resolve quando a tentativa termina
 */
export const useItemAction = (
  action: (ids: string[]) => Promise<RetriggerResult[]>,
  refresh: () => unknown,
  texts: ItemActionTexts
) => {
  const [refused, setRefused] = useState<Record<string, string>>({})
  const [running, setRunning] = useState<Record<string, true>>({})
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>())

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(clearTimeout)
  }, [])

  const refuse = (id: string, reason: string) => {
    setRefused((prev) => ({ ...prev, [id]: reason }))
    clearTimeout(timers.current.get(id))
    timers.current.set(
      id,
      setTimeout(() => {
        timers.current.delete(id)
        setRefused((prev) => without(prev, [id]))
      }, REFUSAL_TTL_MS)
    )
  }

  const attempt = async (ids: string[]) => {
    const results = await action(ids)

    if (!results?.length)
      throw new Error('O servidor não devolveu o resultado.')

    const accepted = results.filter((result) => result.success)
    results
      .filter((result) => !result.success)
      .forEach((result) => refuse(result.id, result.message ?? texts.refused))

    if (ids.length === 1) {
      const [result] = results
      if (!result.success) {
        const reason = result.message ?? texts.refused
        throw new Error(humanizeError(reason) ?? reason)
      }
      return texts.successOne(result)
    }

    if (!accepted.length) throw new Error(texts.noneAccepted)
    return texts.successMany(accepted, ids.length)
  }

  const run = async (ids: string[]) => {
    const pending = ids.filter((id) => !running[id])
    if (!pending.length) return

    setRunning((prev) => ({
      ...prev,
      ...Object.fromEntries(pending.map((id) => [id, true as const]))
    }))
    setRefused((prev) => without(prev, pending))

    await toast
      .promise(attempt(pending), {
        loading: texts.loading,
        success: (message) => message,
        error: (error) =>
          error?.response?.data?.message ?? error?.message ?? texts.failure
      })
      .catch(() => undefined)
      .finally(() => {
        setRunning((prev) => without(prev, pending))
        refresh()
      })
  }

  return {
    run,
    refused,
    isRunning: (id: string) => !!running[id],
    busy: Object.keys(running).length > 0
  }
}
