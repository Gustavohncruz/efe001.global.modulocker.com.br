import { useEffect, useState } from 'react'
import type { PaginationInfo } from '@/types/common'

const FIRST_LOAD_GRACE_MS = 1500

interface UseFirstLoadParams {
  loading?: boolean
  rowCount: number
  paginationInfo?: PaginationInfo
}

/**
 * @param loading `loading` recebido pela listagem; omitido, a listagem não
 * busca dados e não há primeira resposta a esperar
 * @param rowCount quantidade de registros já renderizáveis
 * @param paginationInfo paginação da resposta corrente, quando houver
 * @returns `true` enquanto nenhuma resposta chegou — some depois de
 * `FIRST_LOAD_GRACE_MS` caso a tela nunca dispare requisição
 */
const useFirstLoad = ({
  loading,
  rowCount,
  paginationInfo
}: UseFirstLoadParams) => {
  const settledNow =
    loading === undefined ||
    loading ||
    rowCount > 0 ||
    paginationInfo !== undefined

  const [settled, setSettled] = useState(settledNow)

  if (!settled && settledNow) {
    setSettled(true)
  }

  useEffect(() => {
    if (settled) return
    const timeout = setTimeout(() => setSettled(true), FIRST_LOAD_GRACE_MS)
    return () => clearTimeout(timeout)
  }, [settled])

  return !settled
}

export { useFirstLoad }
