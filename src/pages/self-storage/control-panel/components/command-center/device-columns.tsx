import dayjs from 'dayjs'
import type { DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import type { IApkResponse, IDownloadDbItem } from '../../types'

const formatDate = (value: string) => dayjs(value).format('DD/MM/YYYY HH:mm:ss')

export const databaseColumns = (
  theme: Theme
): DataTableColumn<IDownloadDbItem>[] => [
  {
    id: 'label',
    header: 'Nome',
    cell: (database) => (
      <span className="font-medium">{database.label || '-'}</span>
    )
  },
  {
    id: 'createdAt',
    header: 'Criado em',
    width: 180,
    cell: (database) => (
      <span className="whitespace-nowrap">{formatDate(database.createdAt)}</span>
    )
  },
  {
    id: 'id',
    header: 'ID',
    cell: (database) => (
      <span className="font-mono text-xs" style={{ color: theme.text.opacity }}>
        {database.id}
      </span>
    )
  }
]

export const apkColumns = (theme: Theme): DataTableColumn<IApkResponse>[] => [
  {
    id: 'uploadedAt',
    header: 'Data',
    width: 180,
    cell: (apk) => (
      <span className="whitespace-nowrap">{formatDate(apk.uploadedAt)}</span>
    )
  },
  {
    id: 'version',
    header: 'Versão',
    width: 140,
    cell: (apk) => <span className="font-mono">{apk.version || '-'}</span>
  },
  {
    id: 'file',
    header: 'Arquivo',
    cell: (apk) => (
      <span className="break-all" style={{ color: theme.text.opacity }}>
        {apk.file}
      </span>
    )
  }
]
