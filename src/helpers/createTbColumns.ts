

import { type ColumnDef, type CellContext } from '@tanstack/react-table'

type CustomColumnDef<T> = ColumnDef<T, unknown> & {
  cell?: (info: CellContext<T, unknown>) => unknown
}

export const isEmptyValue = (value: unknown): boolean => {
  if (value === null || value === undefined) return true
  if (typeof value === 'string' && value.trim() === '') return true
  if (Array.isArray(value) && value.length === 0) return true
  return false
}

export const createTableColumns = <T,>(columns: CustomColumnDef<T>[]): ColumnDef<T, unknown>[] =>
  columns.map((column) => ({
    ...column,
    cell: (info) => {
      if (column.cell) {
        const rendered = column.cell(info)
        return isEmptyValue(rendered) ? '-' : rendered
      }

      return isEmptyValue(info.getValue()) ? '-' : info.getValue()
    },
  }))