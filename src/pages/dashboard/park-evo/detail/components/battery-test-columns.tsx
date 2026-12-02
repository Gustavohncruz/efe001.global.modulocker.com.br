import { StatusBadge, type DataTableColumn } from '@/components/common'
import type { BatteryTestPoint } from '@/pages/dashboard/types'
import { formatDateTime, formatVolts, mvParaVolts } from '../../helpers'
import { numero } from '../helpers'

export const batteryTestColumns: DataTableColumn<BatteryTestPoint>[] = [
  {
    id: 'at',
    header: 'Data',
    cell: (row) => (
      <span className="tabular-nums">{formatDateTime(row.at)}</span>
    )
  },
  {
    id: 'min',
    header: 'Tensão mínima',
    cell: (row) => formatVolts(mvParaVolts(row.minBatteryMv))
  },
  {
    id: 'end',
    header: 'Tensão final',
    cell: (row) => formatVolts(mvParaVolts(row.endBatteryMv))
  },
  {
    id: 'peak',
    header: 'Corrente de pico',
    cell: (row) =>
      row.peakDischargeMa === null ? '-' : `${numero(row.peakDischargeMa)} mA`
  },
  {
    id: 'pass',
    header: 'Mínimo para aprovar',
    cell: (row) => formatVolts(mvParaVolts(row.minPassMv))
  },
  {
    id: 'passed',
    header: 'Resultado',
    cell: (row) => (
      <StatusBadge tone={row.passed ? 'success' : 'error'} dot>
        {row.passed ? 'Aprovado' : 'Reprovado'}
      </StatusBadge>
    )
  }
]
