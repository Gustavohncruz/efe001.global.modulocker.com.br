import { createElement, useMemo, type ReactNode } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { useTheme, type Theme } from '@/theme'
import { createTableColumns, isEmptyValue } from '@/helpers/createTbColumns'
import type { DataTableColumn } from '../data-table'
import { DataViewerRow } from './data-viewer-row'
import type { DataViewerField } from './types'

type DataViewerFields<T> =
  | DataViewerField<T>[]
  | ((theme: Theme) => DataViewerField<T>[])

interface UseDataViewerColumnsOptions<T> {
  breakpoint?: 'mobile' | 'tablet'
  cardHeader?: (row: T) => { title: string; subtitle?: string }
}

const resolveValue = (value: unknown) => (isEmptyValue(value) ? '-' : value)

/**
 * @param fields campos da listagem, ou uma factory que os recebe já com o tema
 * @param options `breakpoint` define até onde vale a visão em cartões (`tablet` padrão: celular e tablet; `mobile` restringe ao celular); `cardHeader` põe título/subtítulo no topo de cada cartão
 * @returns `tableColumns` para o `DataTable`, `rowColumns` para o `CustomTable` e `isMobile` já resolvido pelo breakpoint
 */
const useDataViewerColumns = <T,>(
  fields: DataViewerFields<T>,
  options: UseDataViewerColumnsOptions<T> = {}
) => {
  const { theme, isMobile: mobile, isTablet } = useTheme()
  const { breakpoint = 'tablet', cardHeader } = options

  const isMobile = breakpoint === 'tablet' ? mobile || isTablet : mobile

  const resolvedFields = useMemo(
    () => (typeof fields === 'function' ? fields(theme) : fields),
    [fields, theme]
  )

  const tableColumns = useMemo<DataTableColumn<T>[]>(
    () =>
      resolvedFields
        .filter((field) => field.hideOn !== 'table')
        .map((field) => ({
          id: field.id,
          header: field.label,
          width: field.width,
          align: field.align,
          cellClassName: field.cellClassName,
          cell: (row) => {
            const value = resolveValue(field.value(row, 'table')) as ReactNode
            return field.code
              ? createElement('span', { className: 'font-mono' }, value)
              : value
          }
        })),
    [resolvedFields]
  )

  const rowColumns = useMemo<ColumnDef<T, unknown>[]>(() => {
    const cardFields = resolvedFields.filter(
      (field) => field.hideOn !== 'cards'
    )
    return createTableColumns<T>([
      {
        id: 'row',
        cell: ({ row }) =>
          createElement(DataViewerRow<T>, {
            row: row.original,
            fields: cardFields,
            header: cardHeader?.(row.original),
            resolveValue
          })
      }
    ])
  }, [resolvedFields, cardHeader])

  return { isMobile, tableColumns, rowColumns, fields: resolvedFields }
}

export { useDataViewerColumns }
export type { DataViewerFields, UseDataViewerColumnsOptions }
