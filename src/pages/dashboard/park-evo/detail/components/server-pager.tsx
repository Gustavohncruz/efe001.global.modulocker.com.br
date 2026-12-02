import { PaginationFooter } from '@/components/common'
import type { PaginationInfo } from '@/types/common'

interface ServerPagerProps {
  info?: PaginationInfo
  onOffset: (offset: number) => void
  onLimit: (limit: number) => void
}

const ServerPager = ({ info, onOffset, onLimit }: ServerPagerProps) => {
  const limit = info?.limit || 20
  const offset = info?.offset ?? 0
  const total = info?.total ?? 0
  const pagina = Math.floor(offset / limit)
  const paginas = Math.max(1, Math.ceil(total / limit))

  if (!info || !total) return null

  return (
    <PaginationFooter
      currentLimit={limit}
      currentPageIndex={pagina}
      totalPages={paginas}
      total={total}
      canPreviousPage={pagina > 0}
      canNextPage={pagina < paginas - 1}
      onFirstPage={() => onOffset(0)}
      onPreviousPage={() => onOffset(Math.max(0, offset - limit))}
      onNextPage={() => onOffset(offset + limit)}
      onLastPage={() => onOffset((paginas - 1) * limit)}
      onPageSizeChange={onLimit}
    />
  )
}

export { ServerPager }
