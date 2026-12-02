import {
  Fragment,
  useEffect,
  useState,
  type ReactNode,
  type TransitionEvent
} from 'react'
import { IconChevronDown } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { MESSAGES } from '@/constants/messages'
import type { PaginationInfo } from '@/types/common'
import { SkeletonBlock } from '../skeleton-block'
import { PaginationFooter } from './pagination-footer'
import { useListSkeleton } from './use-list-skeleton'
import { useOptionalListingFilters } from './use-optional-listing-filters'
import { useRowMotion } from './use-row-motion'

interface DataTableColumn<T> {
  /** Identificador único da coluna. */
  id: string
  /** Conteúdo do cabeçalho (texto ou nó). */
  header?: ReactNode
  /** Renderiza a célula a partir da linha. */
  cell: (row: T, index: number) => ReactNode
  /** Largura fixa opcional (px ou string CSS). */
  width?: number | string
  /** Alinhamento horizontal da coluna. */
  align?: 'left' | 'center' | 'right'
  /** Classes extras aplicadas às células desta coluna. */
  cellClassName?: string
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[]
  data: T[]
  getRowKey: (row: T, index: number) => string
  loading?: boolean
  skeletonCount?: number
  pageSize?: number
  paginated?: boolean
  paginationInfo?: PaginationInfo
  /** Largura mínima da tabela (habilita scroll horizontal). Use `0` para caber sem rolagem. */
  minWidth?: number
  /**
   * Altura fixa da área rolável (px ou string CSS, ex.: `calc(100vh - 240px)`).
   * Quando definida, o corpo ocupa exatamente essa altura — preenchendo o espaço
   * disponível — rola verticalmente no excesso e mantém o cabeçalho fixo (sticky).
   */
  bodyHeight?: number | string
  /** Altura máxima da área rolável: cresce com o conteúdo e só rola no excesso, com o cabeçalho fixo. */
  maxBodyHeight?: number | string
  /** Conteúdo expansível por linha; quando definido, exibe o gatilho de expandir. */
  renderExpanded?: (row: T) => ReactNode
  /** Ação por linha (ex.: menu de contexto), renderizada na última coluna. */
  renderRowAction?: (row: T) => ReactNode
  /** Ação no canto direito do cabeçalho (ex.: incluir um item); mantém o cabeçalho visível com a lista vazia. */
  headerAction?: ReactNode
  /** Anima a entrada, a saída e a troca de posição das linhas. */
  animateRows?: boolean
  /** Clique na linha (ex.: navegar ao detalhe). Ignorado quando `renderExpanded` é usado. */
  onRowClick?: (row: T) => void
  /**
   * Faixa colorida à esquerda da linha, para destacar o que pede atenção
   * (falha, agendamento). Devolva `undefined` nas linhas sem destaque —
   * marcar todas anula o próprio destaque.
   */
  getRowAccentColor?: (row: T) => string | undefined
  onPaginationChange?: (offset: number, limit: number) => void
  emptyMessage?: string
}

const DataTable = <T,>({
  columns,
  data,
  getRowKey,
  loading,
  skeletonCount = 5,
  pageSize = 20,
  paginated = true,
  paginationInfo,
  minWidth = 820,
  bodyHeight,
  maxBodyHeight,
  renderExpanded,
  renderRowAction,
  headerAction,
  animateRows,
  onRowClick,
  getRowAccentColor,
  onPaginationChange,
  emptyMessage
}: DataTableProps<T>) => {
  const { theme } = useTheme()
  const { setActiveOffsetFilter, setActiveLimitFilter } =
    useOptionalListingFilters()

  // `activeKey` = linha cujo detalhe está montado; `open` = estado visual
  // (aberto/fechado). Mantê-los separados permite animar também o fechamento:
  // ao fechar, `open` vira false e a linha só é desmontada ao fim da transição.
  const [activeKey, setActiveKey] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [clientPageIndex, setClientPageIndex] = useState(0)
  const [clientLimit, setClientLimit] = useState(pageSize)
  const [clientDataLength, setClientDataLength] = useState(data.length)

  if (data.length !== clientDataLength) {
    setClientDataLength(data.length)
    setClientPageIndex(0)
  }

  const pagInfo = paginationInfo
  const isServerSide = !!pagInfo

  const { showSkeleton, fetching, markPageChange } = useListSkeleton({
    loading,
    rowCount: data.length,
    paginationInfo
  })

  const currentLimit = isServerSide ? pagInfo?.limit || pageSize : clientLimit
  const currentPageIndex = isServerSide
    ? Math.floor((pagInfo?.offset ?? 0) / (pagInfo?.limit || pageSize))
    : clientPageIndex

  const totalPages = Math.max(
    1,
    isServerSide
      ? Math.ceil((pagInfo?.total ?? 0) / currentLimit)
      : Math.ceil(data.length / currentLimit)
  )

  const canPreviousPage = currentPageIndex > 0
  const canNextPage = currentPageIndex < totalPages - 1

  // Server-side já entrega a página corrente; client-side fatia localmente.
  const rows =
    isServerSide || !paginated
      ? data
      : data.slice(
          currentPageIndex * currentLimit,
          currentPageIndex * currentLimit + currentLimit
        )

  const { displayRows, rowRef } = useRowMotion({
    rows,
    getRowKey,
    enabled: animateRows
  })

  const currentOffset = pagInfo?.offset ?? 0

  const goToOffset = (offset: number) => {
    if (!isServerSide) return
    if (onPaginationChange) onPaginationChange(offset, currentLimit)
    else setActiveOffsetFilter(offset)
  }

  const handleFirstPage = () =>
    isServerSide ? goToOffset(0) : setClientPageIndex(0)
  const handlePreviousPage = () =>
    isServerSide
      ? goToOffset(Math.max(0, currentOffset - currentLimit))
      : setClientPageIndex((p) => Math.max(0, p - 1))
  const handleNextPage = () =>
    isServerSide
      ? goToOffset(currentOffset + currentLimit)
      : setClientPageIndex((p) => Math.min(totalPages - 1, p + 1))
  const handleLastPage = () =>
    isServerSide
      ? goToOffset((totalPages - 1) * currentLimit)
      : setClientPageIndex(totalPages - 1)

  const handlePageSizeChange = (size: number) => {
    if (isServerSide && onPaginationChange) {
      onPaginationChange(0, size)
    } else if (isServerSide) {
      setActiveLimitFilter(size)
      setActiveOffsetFilter(0)
    } else {
      setClientLimit(size)
      setClientPageIndex(0)
    }
  }

  // Ao montar/trocar a linha ativa, dispara a abertura no próximo frame para que
  // a transição saia de `grid-rows-[0fr]` (fechado) para `[1fr]` (aberto).
  useEffect(() => {
    if (!activeKey) return
    const frame = requestAnimationFrame(() => setOpen(true))
    return () => cancelAnimationFrame(frame)
  }, [activeKey])

  const toggleRow = (key: string) => {
    if (activeKey === key) {
      // Mesma linha: apenas fecha (o desmonte ocorre ao fim da transição).
      setOpen(false)
    } else {
      // Outra linha (ou nenhuma): monta fechada e o efeito acima anima a abertura.
      setActiveKey(key)
      setOpen(false)
    }
  }

  // Desmonta o conteúdo somente quando a própria transição de fechamento do
  // wrapper termina (ignora transições que borbulham do conteúdo interno).
  const handleExpandTransitionEnd = (
    event: TransitionEvent<HTMLDivElement>
  ) => {
    if (event.target === event.currentTarget && !open) setActiveKey(null)
  }

  const alignClass = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right'
  }

  const scrollsVertically = bodyHeight != null || maxBodyHeight != null

  // Com altura fixa, o corpo rola e o cabeçalho precisa ficar fixo no topo.
  const stickyHeaderStyle = scrollsVertically
    ? { position: 'sticky' as const, top: 0, zIndex: 1 }
    : undefined

  const hasActionColumn = !!renderRowAction || headerAction != null

  const totalCols =
    columns.length + (renderExpanded ? 1 : 0) + (hasActionColumn ? 1 : 0)

  const tableHead = (
    <thead>
      <tr>
        {renderExpanded && (
          <th
            className="px-4 py-3"
            style={{
              width: 44,
              backgroundColor: theme.background.primary,
              borderBottom: `1px solid ${theme.border.secondary}`,
              ...stickyHeaderStyle
            }}
          />
        )}
        {columns.map((col) => (
          <th
            key={col.id}
            className={`px-4 py-3 text-xs font-bold tracking-wide whitespace-nowrap uppercase ${
              alignClass[col.align ?? 'left']
            }`}
            style={{
              width: col.width,
              color: theme.text.opacity,
              backgroundColor: theme.background.primary,
              borderBottom: `1px solid ${theme.border.secondary}`,
              ...stickyHeaderStyle
            }}
          >
            {col.header}
          </th>
        ))}
        {hasActionColumn && (
          <th
            className="px-4 py-1.5 text-right"
            style={{
              width: 56,
              backgroundColor: theme.background.primary,
              borderBottom: `1px solid ${theme.border.secondary}`,
              ...stickyHeaderStyle
            }}
          >
            {headerAction}
          </th>
        )}
      </tr>
    </thead>
  )

  return (
    <div className="flex w-full flex-1 flex-col overflow-hidden rounded-lg">
      <div
        className={`rounded-xl border ${
          scrollsVertically ? 'overflow-auto' : 'flex-1 overflow-x-auto'
        }`}
        style={{
          backgroundColor: theme.background.secondary,
          borderColor: theme.border.secondary,
          height: bodyHeight,
          maxHeight: maxBodyHeight
        }}
      >
        {showSkeleton ? (
          <table
            data-testid="data-table-skeleton"
            className="w-full border-collapse animate-pulse text-sm"
            style={{ minWidth }}
          >
            {tableHead}
            <tbody>
              {Array.from({ length: skeletonCount }).map((_, rowIndex) => (
                <tr
                  key={rowIndex}
                  style={{
                    backgroundColor:
                      rowIndex % 2 === 1
                        ? theme.background.primary
                        : 'transparent'
                  }}
                >
                  {renderExpanded && <td className="px-4 py-3" />}
                  {columns.map((col, colIndex) => (
                    <td
                      key={col.id}
                      className={`px-4 py-3 align-middle ${
                        alignClass[col.align ?? 'left']
                      }`}
                    >
                      <SkeletonBlock
                        className="inline-block h-3.5 align-middle"
                        style={{
                          width: `${45 + ((rowIndex * 7 + colIndex * 13) % 45)}%`
                        }}
                      />
                    </td>
                  ))}
                  {hasActionColumn && <td className="px-4 py-3" />}
                </tr>
              ))}
            </tbody>
          </table>
        ) : displayRows.length === 0 && headerAction == null ? (
          <div
            className="p-8 text-center text-sm italic"
            style={{ color: theme.text.secondary }}
          >
            {emptyMessage ?? MESSAGES.content.table}
          </div>
        ) : (
          <table
            className="w-full border-collapse text-sm"
            style={{ minWidth, color: theme.text.primary }}
          >
            {tableHead}
            <tbody>
              {displayRows.length === 0 && (
                <tr>
                  <td
                    colSpan={totalCols}
                    className="p-8 text-center text-sm italic"
                    style={{ color: theme.text.secondary }}
                  >
                    {emptyMessage ?? MESSAGES.content.table}
                  </td>
                </tr>
              )}
              {displayRows.map(
                ({ key, row, index, leaving, height }, position) => {
                  if (leaving === 'collapse') {
                    return (
                      <tr key={key} ref={rowRef(key)} style={{ height }}>
                        <td colSpan={totalCols} className="p-0" />
                      </tr>
                    )
                  }
                  const isActive = activeKey === key
                  const isOpen = isActive && open
                  // A última linha não recebe borda inferior: a borda do container
                  // já fecha visualmente a tabela.
                  const isLastRow = position === displayRows.length - 1
                  const cellBorderStyle = isLastRow
                    ? undefined
                    : `1px solid ${theme.border.secondary}`
                  const accentColor = getRowAccentColor?.(row)
                  // A faixa vai na primeira célula: `border-collapse` descarta
                  // borda aplicada no <tr>.
                  const accentStyle = accentColor
                    ? { borderLeft: `3px solid ${accentColor}` }
                    : undefined
                  return (
                    <Fragment key={key}>
                      <tr
                        ref={rowRef(key)}
                        className={`transition-colors hover:bg-amber-600/5 ${
                          renderExpanded || onRowClick ? 'cursor-pointer' : ''
                        }`}
                        style={{
                          backgroundColor:
                            index % 2 === 1
                              ? theme.background.primary
                              : 'transparent',
                          pointerEvents: leaving ? 'none' : undefined
                        }}
                        onClick={
                          renderExpanded
                            ? () => toggleRow(key)
                            : onRowClick
                              ? () => onRowClick(row)
                              : undefined
                        }
                      >
                        {renderExpanded && (
                          <td
                            className="px-4 py-3 align-middle"
                            style={{
                              borderBottom: cellBorderStyle,
                              ...accentStyle
                            }}
                          >
                            <IconChevronDown
                              size={18}
                              className="transition-transform"
                              style={{
                                transform: isOpen
                                  ? 'rotate(180deg)'
                                  : 'rotate(0deg)',
                                color: isOpen
                                  ? theme.decoration.main
                                  : theme.text.opacity
                              }}
                            />
                          </td>
                        )}
                        {columns.map((col, colIndex) => (
                          <td
                            key={col.id}
                            className={`px-4 py-3 align-middle ${
                              alignClass[col.align ?? 'left']
                            } ${col.cellClassName ?? ''}`}
                            style={{
                              borderBottom: cellBorderStyle,
                              ...(!renderExpanded && colIndex === 0
                                ? accentStyle
                                : undefined)
                            }}
                          >
                            {col.cell(row, index)}
                          </td>
                        ))}
                        {hasActionColumn && (
                          <td
                            className="px-4 py-3 text-right align-middle"
                            style={{ borderBottom: cellBorderStyle }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            {renderRowAction?.(row)}
                          </td>
                        )}
                      </tr>
                      {renderExpanded && isActive && (
                        <tr>
                          <td colSpan={totalCols} className="p-0">
                            <div
                              className={`grid transition-all duration-300 ease-in-out ${
                                isOpen
                                  ? 'grid-rows-[1fr] opacity-100'
                                  : 'grid-rows-[0fr] opacity-0'
                              }`}
                              onTransitionEnd={handleExpandTransitionEnd}
                            >
                              <div className="overflow-hidden">
                                <div
                                  style={{
                                    backgroundColor: theme.background.primary,
                                    borderLeft: `3px solid ${theme.decoration.main}`,
                                    borderBottom: cellBorderStyle
                                  }}
                                >
                                  {renderExpanded(row)}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  )
                }
              )}
            </tbody>
          </table>
        )}
      </div>

      {paginated && !fetching && rows.length > 0 && (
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

export { DataTable }
export type { DataTableColumn, DataTableProps }
