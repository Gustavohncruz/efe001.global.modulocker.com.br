/* eslint-disable react-hooks/incompatible-library */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useRef, type ReactNode } from 'react'
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
  type ColumnDef,
  type Row
} from '@tanstack/react-table'
import { useTheme } from '@/theme'
import { MESSAGES } from '@/constants/messages'
import type { PaginationInfo } from '@/types/common'
import { SkeletonBlock } from '../skeleton-block'
import { SkeletonCard } from '../skeleton-card'
import { PaginationFooter } from './pagination-footer'
import { useListSkeleton } from './use-list-skeleton'
import { useOptionalListingFilters } from './use-optional-listing-filters'

type CustomTableProps<T> = {
  columns: ColumnDef<T, any>[]
  data: T[]
  pageSize?: number
  paginated?: boolean
  loading?: boolean
  skeletonCount?: number
  renderRowAction?: (row: Row<T>) => ReactNode
  paginationInfo?: PaginationInfo
  getRowAccentColor?: (row: Row<T>) => string | undefined
  renderSkeleton?: () => ReactNode
}

const CustomTable = <T,>({
  columns,
  data,
  pageSize = 20,
  paginated = true,
  loading,
  skeletonCount = 5,
  renderRowAction,
  paginationInfo,
  getRowAccentColor,
  renderSkeleton
}: CustomTableProps<T>) => {
  const { theme } = useTheme()
  const { setActiveOffsetFilter, setActiveLimitFilter } =
    useOptionalListingFilters()

  const lastPaginationInfo = useRef(paginationInfo)
  if (paginationInfo) {
    lastPaginationInfo.current = paginationInfo
  }
  const pagInfo = paginationInfo ?? lastPaginationInfo.current

  const isServerSide = !!pagInfo

  const { showSkeleton, fetching, markPageChange } = useListSkeleton({
    loading,
    rowCount: data.length,
    paginationInfo: pagInfo
  })

  const serverPageCount = pagInfo
    ? Math.ceil((pagInfo.total ?? 0) / (pagInfo.limit || pageSize))
    : 1

  const serverPageIndex = pagInfo
    ? Math.floor((pagInfo.offset ?? 0) / (pagInfo.limit || pageSize))
    : 0

  const table = useReactTable({
    data,
    columns,
    ...(isServerSide
      ? {
          manualPagination: true,
          pageCount: serverPageCount,
          state: {
            pagination: {
              pageIndex: serverPageIndex,
              pageSize: pagInfo?.limit || pageSize
            }
          }
        }
      : paginated
        ? {
            state: { pagination: { pageIndex: 0, pageSize } },
            getPaginationRowModel: getPaginationRowModel()
          }
        : {}),
    getCoreRowModel: getCoreRowModel()
  })

  const currentLimit = isServerSide
    ? pagInfo?.limit || pageSize
    : table.getState().pagination.pageSize

  const currentPageIndex = isServerSide
    ? serverPageIndex
    : table.getState().pagination.pageIndex

  const totalPages = Math.max(
    1,
    isServerSide ? serverPageCount : table.getPageCount()
  )

  const canPreviousPage = currentPageIndex > 0
  const canNextPage = currentPageIndex < totalPages - 1

  const currentOffset = pagInfo?.offset ?? 0

  const handleFirstPage = () => {
    if (isServerSide) {
      setActiveOffsetFilter(0)
    } else {
      table.firstPage()
    }
  }

  const handlePreviousPage = () => {
    if (isServerSide) {
      setActiveOffsetFilter(Math.max(0, currentOffset - currentLimit))
    } else {
      table.previousPage()
    }
  }

  const handleNextPage = () => {
    if (isServerSide) {
      setActiveOffsetFilter(currentOffset + currentLimit)
    } else {
      table.nextPage()
    }
  }

  const handleLastPage = () => {
    if (isServerSide) {
      setActiveOffsetFilter((totalPages - 1) * currentLimit)
    } else {
      table.lastPage()
    }
  }

  const handlePageSizeChange = (newSize: number) => {
    if (isServerSide) {
      setActiveLimitFilter(newSize)
      setActiveOffsetFilter(0)
    } else {
      table.setPageSize(newSize)
    }
  }
  return (
    <div className="flex w-full flex-1 flex-col overflow-hidden rounded-lg">
      <div className="flex-1 overflow-x-auto">
        <div className="flex flex-col gap-3">
          {showSkeleton ? (
            Array.from({ length: skeletonCount }).map((_, i) =>
              renderSkeleton ? (
                <div
                  key={i}
                  data-testid="custom-table-skeleton"
                  className="relative animate-pulse rounded-xl border p-4 shadow-sm"
                  style={{
                    backgroundColor: theme.background.primary,
                    borderColor: theme.border.secondary
                  }}
                >
                  {renderRowAction && (
                    <SkeletonBlock className="absolute top-3 right-3 h-6 w-6 rounded-full" />
                  )}
                  {renderSkeleton()}
                </div>
              ) : (
                <SkeletonCard key={i} />
              )
            )
          ) : table.getRowModel().rows.length === 0 ? (
            <div
              className="rounded-xl border p-8 text-center text-sm italic"
              style={{
                backgroundColor: theme.background.primary,
                borderColor: theme.border.secondary,
                color: theme.text.secondary
              }}
            >
              {MESSAGES.content.table}
            </div>
          ) : (
            table.getRowModel().rows.map((row) => {
              const accentColor = getRowAccentColor?.(row)
              return (
                <div
                  key={row.id}
                  className="relative rounded-xl border p-4 shadow-sm"
                  style={{
                    backgroundColor: theme.background.primary,
                    // Longhands (evita o conflito shorthand `borderColor` +
                    // `borderLeftColor` que apaga o destaque ao trocar de tema).
                    borderTopColor: theme.border.secondary,
                    borderRightColor: theme.border.secondary,
                    borderBottomColor: theme.border.secondary,
                    borderLeftColor: accentColor ?? theme.border.secondary,
                    borderLeftWidth: accentColor ? '4px' : undefined
                  }}
                >
                  {renderRowAction && (
                    <div className="absolute top-2 right-2">
                      {renderRowAction(row)}
                    </div>
                  )}
                  {row.getVisibleCells().length === 0 ? (
                    <div className="py-4 text-center text-sm text-gray-500 italic">
                      {MESSAGES.content.table}
                    </div>
                  ) : (
                    row
                      .getVisibleCells()
                      .map((cell) => (
                        <div key={cell.id}>
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </div>
                      ))
                  )}
                </div>
              )
            })
          )}
        </div>
      </div>

      {paginated && !fetching && data.length > 0 && (
        <PaginationFooter
          currentLimit={currentLimit}
          currentPageIndex={currentPageIndex}
          totalPages={totalPages}
          canPreviousPage={canPreviousPage}
          canNextPage={canNextPage}
          total={pagInfo?.total}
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

export { CustomTable }
