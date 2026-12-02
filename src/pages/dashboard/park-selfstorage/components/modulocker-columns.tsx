import dayjs from 'dayjs'
import { StatusBadge, type DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import type { IModulockerResponse } from '@/pages/self-storage/types'

export const modulockerColumns = (
  theme: Theme
): DataTableColumn<IModulockerResponse>[] => {
  const secundario = { color: theme.text.opacity }

  return [
    {
      id: 'serial',
      header: 'Modulocker',
      width: 280,
      cell: (modulocker) => (
        <div className="flex flex-col items-start gap-0.5">
          <span className="font-mono text-sm font-semibold">
            {modulocker.serialNumber}
          </span>
          {modulocker.description && (
            <span className="text-xs" style={secundario}>
              {modulocker.description.toUpperCase()}
            </span>
          )}
        </div>
      )
    },
    {
      id: 'conexao',
      header: 'Conexão',
      width: 150,
      cell: (modulocker) => (
        <StatusBadge tone={modulocker.online ? 'success' : 'error'} dot>
          {modulocker.online ? 'Online' : 'Offline'}
        </StatusBadge>
      )
    },
    {
      id: 'set',
      header: 'Set',
      cell: (modulocker) => (
        <span className="text-sm">
          {modulocker.template?.description ?? '-'}
        </span>
      )
    },
    {
      id: 'atualizado',
      header: 'Atualizado em',
      width: 170,
      cell: (modulocker) => (
        <span className="text-sm whitespace-nowrap" style={secundario}>
          {modulocker.updatedAt
            ? dayjs(modulocker.updatedAt).format('DD/MM/YYYY HH:mm')
            : '-'}
        </span>
      )
    }
  ]
}
