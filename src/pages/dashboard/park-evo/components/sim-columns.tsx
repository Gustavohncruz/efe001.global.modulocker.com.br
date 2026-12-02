import { StatusBadge, type DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import type { SimChip } from '@/pages/dashboard/types'
import { formatDateTime } from '../helpers'

const mb = (value: number | null) =>
  value === null ? '—' : `${value.toLocaleString('pt-BR')} MB`

/** Linha do ICCID: agrupa de quatro em quatro para conferir contra a etiqueta. */
const iccid = (value: string) => value.replace(/(.{4})/g, '$1 ').trim()

export const simColumns = (
  theme: Theme,
  condominioPorOwner: Map<string, string>
): DataTableColumn<SimChip>[] => [
  {
    id: 'modulocker',
    header: 'Modulocker',
    width: 260,
    cell: (row) => (
      <div className="flex flex-col items-start gap-0.5">
        <span className="font-mono text-sm font-semibold">
          {row.serialNumber}
        </span>
        {row.description && (
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            {row.description}
          </span>
        )}
      </div>
    )
  },
  {
    id: 'condominio',
    header: 'Condomínio',
    width: 220,
    cell: (row) => (
      <span className="text-sm">
        {(row.ownerId && condominioPorOwner.get(row.ownerId)) || '—'}
      </span>
    )
  },
  {
    id: 'chip',
    header: 'Chip',
    width: 260,
    cell: (row) => (
      <div className="flex flex-col items-start gap-0.5">
        <span className="font-mono text-xs">{iccid(row.iccid)}</span>
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {row.phoneNumber ?? 'sem linha informada'}
        </span>
      </div>
    )
  },
  {
    id: 'saldo',
    header: 'Saldo',
    width: 130,
    align: 'right',
    cell: (row) => (
      <StatusBadge tone={row.emAlerta ? 'error' : 'success'}>
        {mb(row.saldoMb)}
      </StatusBadge>
    )
  },
  {
    id: 'consumo',
    header: 'Consumo',
    width: 170,
    align: 'right',
    cell: (row) => (
      <div className="flex flex-col items-end gap-0.5">
        <span className="text-sm">{mb(row.consumoMb)}</span>
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {row.planoMb === null ? 'sem plano' : `de ${mb(row.planoMb)}`}
          {row.consumoDiaMb !== null && ` · hoje ${mb(row.consumoDiaMb)}`}
        </span>
      </div>
    )
  },
  {
    id: 'operadora',
    header: 'Operadora',
    width: 200,
    cell: (row) => (
      <div className="flex flex-col items-start gap-0.5">
        <span className="text-sm">{row.carrier ?? '—'}</span>
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {[row.carrierAgent, row.technology].filter(Boolean).join(' · ') || '—'}
        </span>
      </div>
    )
  },
  {
    id: 'situacao',
    header: 'Situação',
    width: 170,
    cell: (row) => (
      <div className="flex flex-col items-start gap-0.5">
        <span className="text-sm">
          {[row.situacao, row.trafego].filter(Boolean).join(' · ') || '—'}
        </span>
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {row.onOff ?? '—'}
        </span>
      </div>
    )
  },
  {
    id: 'leitura',
    header: 'Última leitura',
    width: 180,
    cell: (row) => (
      <span className="text-sm" style={{ color: theme.text.opacity }}>
        {formatDateTime(row.fetchedAt)}
      </span>
    )
  }
]
