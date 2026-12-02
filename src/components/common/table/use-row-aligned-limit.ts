import { useCallback, useEffect, useRef, useState } from 'react'
import type { PaginationInfo } from '@/types/common'
import { useOptionalListingFilters } from './use-optional-listing-filters'

interface UseRowAlignedLimitParams {
  paginated: boolean
  paginationInfo?: PaginationInfo
  baseSize: number
  pageSize: number
  loading?: boolean
}

/**
 * @param baseSize tamanho de página escolhido no seletor
 * @param pageSize limite assumido quando a resposta não traz `limit`
 * @param loading `loading` recebido pela listagem
 * @returns `gridRef` para o grid medido e `adjustingLimit`, ligado enquanto a
 * página carregada ainda não tem o limite que completa a última linha
 */
const useRowAlignedLimit = ({
  paginated,
  paginationInfo,
  baseSize,
  pageSize,
  loading
}: UseRowAlignedLimitParams) => {
  const { activeFilters, setActiveOffsetFilter, setActiveLimitFilter } =
    useOptionalListingFilters()

  const [columnsPerRow, setColumnsPerRow] = useState(0)
  const observerRef = useRef<ResizeObserver | null>(null)

  const measureColumns = useCallback((el: HTMLDivElement) => {
    const template = getComputedStyle(el).gridTemplateColumns
    const count = template.split(' ').filter(Boolean).length
    setColumnsPerRow(count || 1)
  }, [])

  const gridRef = useCallback(
    (el: HTMLDivElement | null) => {
      observerRef.current?.disconnect()
      if (!el) return
      measureColumns(el)
      const observer = new ResizeObserver(() => measureColumns(el))
      observer.observe(el)
      observerRef.current = observer
    },
    [measureColumns]
  )

  useEffect(() => () => observerRef.current?.disconnect(), [])

  const alignedLimit =
    columnsPerRow < 1
      ? baseSize
      : Math.ceil(baseSize / columnsPerRow) * columnsPerRow

  const targetLimit =
    paginated && paginationInfo && (paginationInfo.total ?? 0) > baseSize
      ? alignedLimit
      : baseSize

  const fetchedLimit = paginationInfo?.limit || pageSize

  useEffect(() => {
    if (!paginated || !paginationInfo || columnsPerRow < 1) return
    if (targetLimit === fetchedLimit) return
    const pageIndex = Math.floor((paginationInfo.offset ?? 0) / fetchedLimit)
    setActiveLimitFilter(targetLimit)
    setActiveOffsetFilter(pageIndex * targetLimit)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetLimit, fetchedLimit, paginationInfo?.offset, columnsPerRow, paginated])

  const [loadedLimit, setLoadedLimit] = useState<number>()
  if (
    loading &&
    Number(activeFilters?.limit) === targetLimit &&
    loadedLimit !== targetLimit
  ) {
    setLoadedLimit(targetLimit)
  }

  const adjustingLimit =
    paginated &&
    !!activeFilters &&
    !!paginationInfo &&
    columnsPerRow >= 1 &&
    targetLimit !== fetchedLimit &&
    loadedLimit !== targetLimit

  return { gridRef, adjustingLimit }
}

export { useRowAlignedLimit }
