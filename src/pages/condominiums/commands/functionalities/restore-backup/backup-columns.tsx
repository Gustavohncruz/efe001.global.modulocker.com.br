import dayjs from 'dayjs'
import type { DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import { DeviceAssetFileType, type DeviceAssetFile } from '../../types'

const TYPE_LABELS: Record<DeviceAssetFileType, string> = {
  [DeviceAssetFileType.database]: 'Banco de Dados',
  [DeviceAssetFileType.config]: 'Configurações',
  [DeviceAssetFileType.board]: 'Placa'
}

const SIZE_UNITS = ['B', 'KB', 'MB', 'GB']

/**
 * @param value tamanho em bytes, como o backend envia (string)
 */
const formatFileSize = (value: string) => {
  let size = Number(value)
  if (!Number.isFinite(size) || size <= 0) return '-'

  let unit = 0
  while (size >= 1024 && unit < SIZE_UNITS.length - 1) {
    size /= 1024
    unit++
  }

  return `${size.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} ${SIZE_UNITS[unit]}`
}

export const formatBackupDate = (date: string) =>
  dayjs(date).format('DD/MM/YYYY HH:mm:ss')

export const backupColumns = (
  theme: Theme
): DataTableColumn<DeviceAssetFile>[] => [
  {
    id: 'fileName',
    header: 'Arquivo',
    width: 400,
    cell: (backup) => (
      <span className="font-mono font-semibold break-all">
        {backup.fileName}
      </span>
    )
  },
  {
    id: 'types',
    header: 'Tipo',
    width: 400,
    cell: (backup) => (
      <span style={{ color: theme.decoration.main }}>
        {backup.types
          .map((type) => TYPE_LABELS[type] ?? type)
          .sort((a, b) => a.localeCompare(b, 'pt-BR'))
          .join(', ')}
      </span>
    )
  },
  {
    id: 'description',
    header: 'Descrição',
    width: 450,
    cell: (backup) => backup.description || '-'
  },
  {
    id: 'fileSize',
    header: 'Tamanho',
    width: 110,
    align: 'right',
    cell: (backup) => (
      <span className="whitespace-nowrap">
        {formatFileSize(backup.fileSize)}
      </span>
    )
  },
  {
    id: 'createdAt',
    header: 'Data',
    width: 170,
    cell: (backup) => (
      <span className="whitespace-nowrap" style={{ color: theme.text.opacity }}>
        {formatBackupDate(backup.createdAt)}
      </span>
    )
  }
]
