import dayjs from 'dayjs'
import type { DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import { boardTypeLabel, type IManufacturedDevice } from '../../types'
import { FlashStateBadge } from './flash-state-badge'

export const deviceColumns = (
  theme: Theme
): DataTableColumn<IManufacturedDevice>[] => [
  {
    id: 'serial',
    header: 'Serial',
    width: 200,
    cell: (device) => (
      <span className="font-mono font-semibold">{device.serial}</span>
    )
  },
  {
    id: 'boardType',
    header: 'Tipo de placa',
    cell: (device) => (
      <span className="whitespace-nowrap">{boardTypeLabel(device.boardType)}</span>
    )
  },
  {
    id: 'pcbModel',
    header: 'Modelo PCB',
    width: 140,
    cell: (device) => device.pcbModel || '—'
  },
  {
    id: 'firmwareVersion',
    header: 'Firmware',
    width: 140,
    cell: (device) => device.firmwareVersion || '—'
  },
  {
    id: 'operator',
    header: 'Operador',
    width: 140,
    cell: (device) => device.operator || '—'
  },
  {
    id: 'createdAt',
    header: 'Criado em',
    width: 170,
    cell: (device) => (
      <span className="whitespace-nowrap" style={{ color: theme.text.opacity }}>
        {device.createdAt
          ? dayjs(device.createdAt).format('DD/MM/YYYY HH:mm')
          : '—'}
      </span>
    )
  },
  {
    id: 'flashState',
    header: 'Estado',
    width: 160,
    cell: (device) => <FlashStateBadge state={device.flashState} />
  }
]
