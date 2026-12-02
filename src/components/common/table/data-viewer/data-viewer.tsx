import type { ReactNode } from 'react'
import type { PaginationInfo } from '@/types/common'
import { CustomTable } from '../custom-table'
import { DataTable } from '../data-table'
import {
  useDataViewerColumns,
  type DataViewerFields,
  type UseDataViewerColumnsOptions
} from './use-data-viewer-columns'
import { DataViewerRowSkeleton } from './data-viewer-row'
import type { DataViewerView } from './types'

interface DataViewerComponentProps<T> extends UseDataViewerColumnsOptions<T> {
  fields: DataViewerFields<T>
  data: T[]
  getRowKey: (row: T, index: number) => string
  loading?: boolean
  skeletonCount?: number
  pageSize?: number
  paginated?: boolean
  paginationInfo?: PaginationInfo
  view?: DataViewerView
  minWidth?: number
  bodyHeight?: number | string
  renderExpanded?: (row: T) => ReactNode
  renderRowAction?: (row: T) => ReactNode
  onRowClick?: (row: T) => void
  getRowAccentColor?: (row: T) => string | undefined
}

const DataViewerComponent = <T,>({
  fields,
  data,
  getRowKey,
  loading,
  skeletonCount,
  pageSize,
  paginated,
  paginationInfo,
  view,
  minWidth,
  bodyHeight,
  renderExpanded,
  renderRowAction,
  onRowClick,
  getRowAccentColor,
  breakpoint,
  cardHeader
}: DataViewerComponentProps<T>) => {
  const {
    isMobile,
    tableColumns,
    rowColumns,
    fields: resolvedFields
  } = useDataViewerColumns(fields, { breakpoint, cardHeader })

  const activeView: DataViewerView = view ?? (isMobile ? 'cards' : 'table')

  if (activeView === 'cards') {
    return (
      <CustomTable<T>
        columns={rowColumns}
        data={data}
        loading={loading}
        skeletonCount={skeletonCount}
        pageSize={pageSize}
        paginated={paginated}
        paginationInfo={paginationInfo}
        renderRowAction={
          renderRowAction
            ? ({ original }) => renderRowAction(original)
            : undefined
        }
        getRowAccentColor={
          getRowAccentColor
            ? ({ original }) => getRowAccentColor(original)
            : undefined
        }
        renderSkeleton={() => (
          <DataViewerRowSkeleton
            fields={resolvedFields.filter((field) => field.hideOn !== 'cards')}
            header={!!cardHeader}
          />
        )}
      />
    )
  }

  return (
    <DataTable<T>
      columns={tableColumns}
      data={data}
      getRowKey={getRowKey}
      loading={loading}
      skeletonCount={skeletonCount}
      pageSize={pageSize}
      paginated={paginated}
      paginationInfo={paginationInfo}
      minWidth={minWidth}
      bodyHeight={bodyHeight}
      renderExpanded={renderExpanded}
      renderRowAction={renderRowAction}
      onRowClick={onRowClick}
      getRowAccentColor={getRowAccentColor}
    />
  )
}

export { DataViewerComponent }
export type { DataViewerComponentProps }
