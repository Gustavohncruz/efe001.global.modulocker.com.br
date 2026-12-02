import type { DataViewerField } from '@/components/common'
import type { Theme } from '@/theme'
import { fixNameCase } from '@/utils'
import type { IPreEnrollSyncRow } from '../../types'
import { RESIDENT_ENROLLS_TEXTS as T } from '../constants/texts'
import { SyncCell } from './sync-cell'

export const syncColumns = (
  theme: Theme
): DataViewerField<IPreEnrollSyncRow>[] => [
  {
    id: 'name',
    label: T.detail.resident,
    width: 220,
    hideOn: 'cards',
    value: (row) => (
      <span className="font-semibold uppercase">
        {fixNameCase(row.residentName)}
      </span>
    )
  },
  {
    id: 'device',
    label: T.detail.device,
    width: 160,
    colSpan: 6,
    value: (row) => row.description?.toUpperCase()
  },
  {
    id: 'serialNumber',
    label: T.detail.serialNumber,
    width: 160,
    colSpan: 6,
    code: true,
    value: (row) => row.serialNumber
  },
  {
    id: 'status',
    label: T.detail.status,
    width: 120,
    colSpan: 12,
    value: (row) => <SyncCell cell={row.sync} theme={theme} />
  }
]
