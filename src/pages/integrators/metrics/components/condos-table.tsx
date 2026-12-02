import { type FC, useMemo } from 'react'
import {
  DataTable,
  StatusBadge,
  Tooltip,
  type DataTableColumn
} from '@/components/common'
import { useTheme, type Theme } from '@/theme'
import type { ICondoWhatsappRow } from '@/pages/integrators/types'
import { useServicesGetCondosWhatsapp } from '../services'
import { numero, useMetricsPaging } from '../helpers'

interface CondosTableProps {
  search?: string
  /** `'true'` só ativos, `'false'` só inativos, vazio traz todos. */
  activeOnly?: string
}

const columns = (theme: Theme): DataTableColumn<ICondoWhatsappRow>[] => [
  {
    id: 'condominio',
    header: 'Condomínio',
    width: 280,
    cell: (row) => (
      <div className="flex min-w-0 max-w-64 flex-col gap-0.5">
        <span
          className="truncate text-[13px] font-medium"
          style={{ color: theme.text.primary }}
        >
          {row.condominio?.toUpperCase() || '—'}
        </span>
        <span
          className="truncate text-[11px]"
          style={{ color: theme.text.opacity }}
        >
          {row.description?.toUpperCase() || '—'}
        </span>
        {/* O identificador do modulocker é o que liga esta linha às demais
            telas — sem ele a auditoria não sai daqui. */}
        <Tooltip text={row.modulocker || '—'}>
          <span
            className="block truncate text-[11px] font-mono"
            style={{ color: theme.text.opacity }}
          >
            {row.modulocker || '—'}
          </span>
        </Tooltip>
      </div>
    )
  },
  {
    id: 'inactive',
    header: 'Situação',
    cell: (row) => (
      <StatusBadge tone={row.inactive ? 'error' : 'success'}>
        {row.inactive ? 'inativo' : 'ativo'}
      </StatusBadge>
    )
  },
  {
    id: 'totalNotifications',
    header: 'Notificações',
    align: 'right',
    cell: (row) => (
      <span className="text-xs tabular-nums">
        {numero(row.totalNotifications)}
      </span>
    )
  },
  {
    id: 'deliveredCount',
    header: 'Entregues',
    align: 'right',
    cell: (row) => (
      <span className="text-xs tabular-nums">{numero(row.deliveredCount)}</span>
    )
  },
  {
    id: 'blockedOrFailedCount',
    header: 'Bloqueadas/falhas',
    align: 'right',
    cell: (row) => (
      <span className="text-xs tabular-nums">
        {numero(row.blockedOrFailedCount)}
      </span>
    )
  },
  {
    id: 'statusSummary',
    header: 'Detalhe',
    align: 'right',
    cell: (row) => (
      // Os sete baldes de statusSummary somam totalNotifications; omitir
      // qualquer um faz a conta não fechar para quem confere a linha.
      <span className="text-[11px]" style={{ color: theme.text.opacity }}>
        sucesso {numero(row.statusSummary?.success)} · blocklist{' '}
        {numero(row.statusSummary?.blocklist)} · sem ticket{' '}
        {numero(row.statusSummary?.noTicket)} · condo inativo{' '}
        {numero(row.statusSummary?.condoInactive)} · esgotadas{' '}
        {numero(row.statusSummary?.failed)} · pendentes{' '}
        {numero(row.statusSummary?.otherOrPending)} · n/a{' '}
        {numero(row.statusSummary?.notApplicable)}
      </span>
    )
  }
]

/**
 * Auditoria de condomínios marcados para notificar por WhatsApp × entrega
 * efetiva. A soma de statusSummary bate com totalNotifications — é a mesma
 * classificação de wppStatusSql usada nos KPIs.
 */
const CondosTable: FC<CondosTableProps> = ({ search, activeOnly }) => {
  const { theme } = useTheme()
  const { page, limit } = useMetricsPaging()

  const { condos, condosInfo, loadingCondos, refreshingCondos } =
    useServicesGetCondosWhatsapp({
      search: search || undefined,
      activeOnly: activeOnly || undefined,
      page,
      limit
    })

  const cols = useMemo(() => columns(theme), [theme])

  return (
    <DataTable<ICondoWhatsappRow>
      columns={cols}
      data={condos}
      getRowKey={(row) => String(row.id)}
      loading={loadingCondos || refreshingCondos}
      paginationInfo={condosInfo}
      minWidth={1100}
    />
  )
}

export { CondosTable }
