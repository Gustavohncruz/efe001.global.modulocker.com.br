import { useCallback, useEffect, useRef, useState } from 'react'
import type { PaginationInfo } from '@/types/common'

const PENDING_TIMEOUT_MS = 15000

/**
 * Skeleton entre o clique na paginação e a chegada da nova página: enquanto a
 * listagem ainda mostra os dados da página anterior, `pendingPage` fica ligado.
 * Desliga sozinho quando a paginação da resposta muda — e, por segurança,
 * depois de `PENDING_TIMEOUT_MS`, caso a requisição falhe.
 *
 * @param paginationInfo paginação da resposta corrente; sem ela não há skeleton
 * @returns `pendingPage` para o skeleton e `markPageChange` para o rodapé
 */
const usePagePending = (paginationInfo?: PaginationInfo) => {
  const [pendingKey, setPendingKey] = useState<string | null>(null)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const pageKey = `${paginationInfo?.offset ?? 0}-${paginationInfo?.limit ?? 0}`
  const hasPagination = Boolean(paginationInfo)

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    },
    []
  )

  const markPageChange = useCallback(() => {
    if (!hasPagination) return
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(
      () => setPendingKey(null),
      PENDING_TIMEOUT_MS
    )
    setPendingKey(pageKey)
  }, [hasPagination, pageKey])

  return {
    pendingPage: pendingKey !== null && pendingKey === pageKey,
    markPageChange
  }
}

export { usePagePending }
