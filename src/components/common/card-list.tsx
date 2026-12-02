import { useState, type ReactNode } from 'react'
import { useTheme } from '@/theme'
import { MESSAGES } from '@/constants/messages'
import type { PaginationInfo } from '@/types/common'
import { SkeletonCard } from './skeleton-card'
import {
  PaginationFooter,
  useListSkeleton,
  useOptionalListingFilters,
  useRowAlignedLimit
} from './table'

/**
 * Máximo de cards por linha (na maior resolução). O grid é responsivo e reduz
 * a quantidade de colunas conforme a largura da tela. Omitido, mantém o padrão
 * de 1 → 2 → 3 colunas.
 *
 * As classes precisam ser strings estáticas para o Tailwind detectá-las na
 * build — por isso um mapa fixo em vez de interpolação dinâmica.
 */
const columnClasses: Record<number, string> = {
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
  5: 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5',
  6: 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6'
}

const DEFAULT_COLUMN_CLASSES = 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'

interface CardListProps<T> {
  data: T[]
  renderCard: (item: T, index: number) => ReactNode
  loading?: boolean
  paginated?: boolean
  pageSize?: number
  paginationInfo?: PaginationInfo
  skeletonCount?: number
  emptyMessage?: string
  /** Máximo de cards por linha na maior resolução (2–6). Padrão: 3. */
  columns?: keyof typeof columnClasses
}

const CardList = <T,>({
  data,
  renderCard,
  loading,
  paginated = true,
  pageSize = 20,
  paginationInfo,
  skeletonCount = 3,
  emptyMessage = MESSAGES.content.table,
  columns
}: CardListProps<T>) => {
  const { theme } = useTheme()
  const { setActiveOffsetFilter, setActiveLimitFilter } =
    useOptionalListingFilters()

  const [baseSize, setBaseSize] = useState(() => paginationInfo?.limit ?? pageSize)

  const { gridRef, adjustingLimit } = useRowAlignedLimit({
    paginated,
    paginationInfo,
    baseSize,
    pageSize,
    loading
  })

  const { showSkeleton, fetching, markPageChange } = useListSkeleton({
    loading,
    rowCount: data.length,
    paginationInfo,
    holding: adjustingLimit
  })

  const fetchedLimit = paginationInfo?.limit || pageSize
  const totalPages = Math.max(
    1,
    paginationInfo ? Math.ceil((paginationInfo.total ?? 0) / fetchedLimit) : 1
  )
  const currentPageIndex = paginationInfo
    ? Math.floor((paginationInfo.offset ?? 0) / fetchedLimit)
    : 0
  const currentOffset = paginationInfo?.offset ?? 0

  const canPreviousPage = currentPageIndex > 0
  const canNextPage = currentPageIndex < totalPages - 1

  const handleFirstPage = () => setActiveOffsetFilter(0)
  const handlePreviousPage = () =>
    setActiveOffsetFilter(Math.max(0, currentOffset - fetchedLimit))
  const handleNextPage = () =>
    setActiveOffsetFilter(currentOffset + fetchedLimit)
  const handleLastPage = () =>
    setActiveOffsetFilter((totalPages - 1) * fetchedLimit)
  const handlePageSizeChange = (newSize: number) => {
    setBaseSize(newSize)
    setActiveLimitFilter(newSize)
    setActiveOffsetFilter(0)
  }

  const gridClasses = `grid gap-4 ${
    columns ? columnClasses[columns] : DEFAULT_COLUMN_CLASSES
  }`

  return (
    <div className="flex w-full flex-1 flex-col overflow-hidden rounded-lg">
      <div className="flex-1 overflow-y-auto">
        {showSkeleton ? (
          <div ref={gridRef} className={gridClasses}>
            {Array.from({ length: skeletonCount }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : data.length === 0 ? (
          <div
            className="rounded-xl border p-8 text-center text-sm italic"
            style={{
              backgroundColor: theme.background.primary,
              borderColor: theme.border.secondary,
              color: theme.text.secondary
            }}
          >
            {emptyMessage}
          </div>
        ) : (
          <div ref={gridRef} className={gridClasses}>
            {data.map((item, index) => (
              <div key={index}>{renderCard(item, index)}</div>
            ))}
          </div>
        )}
      </div>

      {paginated && !fetching && data.length > 0 && (
        <PaginationFooter
          currentLimit={baseSize}
          currentPageIndex={currentPageIndex}
          totalPages={totalPages}
          canPreviousPage={canPreviousPage}
          canNextPage={canNextPage}
          total={paginationInfo?.total}
          onFirstPage={handleFirstPage}
          onPreviousPage={handlePreviousPage}
          onNextPage={handleNextPage}
          onLastPage={handleLastPage}
          onPageSizeChange={handlePageSizeChange}
          onPageChangeStart={markPageChange}
        />
      )}
    </div>
  )
}

export { CardList }
export type { CardListProps }
