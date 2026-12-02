import dayjs from 'dayjs'
import type { DataTableColumn } from '@/components/common'
import type { ICategoryHistoryEntry } from '../../../types'

const KIND_LABELS: Record<ICategoryHistoryEntry['kind'], string> = {
  CATEGORIA: 'Categoria',
  UNIDADES: 'Unidades',
  ESCOPO: 'Escopo',
  POLITICA: 'Política',
  UNIDADE: 'Unidade'
}

export const historyColumns = (): DataTableColumn<ICategoryHistoryEntry>[] => [
  { id: 'at', header: 'Data', width: 150, cell: (entry) => dayjs(entry.at).format('DD/MM/YYYY HH:mm') },
  { id: 'kind', header: 'Tipo', width: 110, cell: (entry) => KIND_LABELS[entry.kind] },
  { id: 'description', header: 'Alteração', width: 420, cell: (entry) => entry.description },
  { id: 'changedBy', header: 'Responsável', width: 160, cell: (entry) => entry.changedBy ?? '-' }
]
