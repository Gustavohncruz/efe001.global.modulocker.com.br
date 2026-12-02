import type { PaginationInfo } from '@/types/common'
import { useEmptySettle } from './use-empty-settle'
import { useFirstLoad } from './use-first-load'
import { usePagePending } from './use-page-pending'

interface UseListSkeletonParams {
  loading?: boolean
  rowCount: number
  paginationInfo?: PaginationInfo
  holding?: boolean
}

/**
 * @param loading `loading` recebido pela listagem
 * @param rowCount quantidade de registros já renderizáveis
 * @param paginationInfo paginação da resposta corrente, quando houver
 * @param holding espera própria do componente, somada ao `loading`
 * @returns `showSkeleton` para o corpo, `fetching` para esconder o rodapé e
 * `markPageChange` para o `PaginationFooter`
 */
const useListSkeleton = ({
  loading,
  rowCount,
  paginationInfo,
  holding = false
}: UseListSkeletonParams) => {
  const { pendingPage, markPageChange } = usePagePending(paginationInfo)
  const awaitingFirstLoad = useFirstLoad({ loading, rowCount, paginationInfo })

  const fetching = !!loading || holding
  const settlingEmpty = useEmptySettle({
    loading,
    fetching,
    empty: rowCount === 0
  })

  return {
    showSkeleton: fetching || pendingPage || awaitingFirstLoad || settlingEmpty,
    fetching,
    markPageChange
  }
}

export { useListSkeleton }
