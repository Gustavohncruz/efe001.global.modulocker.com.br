import type { ReactNode } from 'react'

type DataViewerView = 'table' | 'cards'

type DataViewerColSpan = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12

interface DataViewerField<T> {
  id: string
  label: string
  /**
   * @param row registro da linha
   * @param view `table` no desktop (DataTable) e `cards` no mobile (CustomTable) — para truncar ou simplificar o valor conforme o espaço
   * @returns o valor da célula; vazio (`null`, `undefined`, `''`, `[]`) vira `'-'`
   */
  value: (row: T, view: DataViewerView) => ReactNode
  width?: number | string
  align?: 'left' | 'center' | 'right'
  cellClassName?: string
  colSpan?: DataViewerColSpan
  code?: boolean
  hideOn?: DataViewerView
}

export type { DataViewerColSpan, DataViewerField, DataViewerView }
