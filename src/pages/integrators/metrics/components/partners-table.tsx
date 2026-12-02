import { type FC, useMemo } from 'react'
import {
  DataTable,
  StatusBadge,
  Tooltip,
  type DataTableColumn
} from '@/components/common'
import { useTheme, type Theme } from '@/theme'
import type {
  IIntegratorSummary,
  IntegratorWindow
} from '@/pages/integrators/types'
import { useServicesGetIntegratorsMetrics } from '../services'
import { dataHora, numero, taxaTone, useMetricsPaging } from '../helpers'
import { formatPhone } from '@/utils'

interface PartnersTableProps {
  window: IntegratorWindow
}

const columns = (theme: Theme): DataTableColumn<IIntegratorSummary>[] => [
  {
    id: 'name',
    header: 'Parceiro',
    width: 300,
    cell: (partner) => (
      <div className="flex min-w-0 max-w-72 flex-col gap-0.5">
        <span
          className="truncate text-[13px] font-medium"
          style={{ color: theme.text.primary }}
        >
          {partner?.name?.toUpperCase() || '—'}
        </span>
        <Tooltip text={partner.callbackUrl || '—'}>
          <span
            className="block truncate text-[11px] font-mono"
            style={{ color: theme.text.opacity }}
          >
            {partner.callbackUrl?.toLowerCase() || '—'}
          </span>
        </Tooltip>
        {/* Contato do cadastro: quem vê o parceiro quebrado é quem precisa
            avisar, e sem isso a linha obriga a abrir outra tela. */}
        {(partner.email || partner.phone) && (
          <span
            className="truncate text-[11px]"
            style={{ color: theme.text.opacity }}
          >
            {[partner.email?.toLowerCase(), formatPhone(partner.phone ?? '')]
              .filter(Boolean)
              .join(' · ')}
          </span>
        )}
      </div>
    )
  },
  {
    id: 'totalCallbacks',
    header: 'Chamadas',
    align: 'right',
    cell: (partner) => (
      <div className="flex flex-col items-end gap-0.5">
        <span className="text-xs tabular-nums">
          {numero(partner.totalCallbacks)}
        </span>
        <span
          className="text-[11px] tabular-nums"
          style={{ color: theme.text.opacity }}
        >
          {numero(partner.successCount)} ok
        </span>
      </div>
    )
  },
  {
    id: 'failureCount',
    header: 'Erros',
    align: 'right',
    cell: (partner) => (
      <span className="text-xs tabular-nums">
        {numero(partner.failureCount)}
      </span>
    )
  },
  {
    id: 'successRatePercent',
    header: 'Taxa',
    cell: (partner) =>
      partner.totalCallbacks ? (
        <StatusBadge tone={taxaTone(partner.successRatePercent)}>
          {partner.successRatePercent.toLocaleString('pt-BR')} %
        </StatusBadge>
      ) : (
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          —
        </span>
      )
  },
  {
    id: 'deliveryCount',
    header: 'Entregas',
    align: 'right',
    cell: (partner) => (
      <span className="text-xs tabular-nums">
        {numero(partner.deliveryCount)}
      </span>
    )
  },
  {
    id: 'apiRequests',
    header: 'Chamadas API',
    align: 'right',
    cell: (partner) => (
      <div className="flex flex-col gap-0.5">
        <span className="text-xs tabular-nums">
          {numero(partner.apiRequests)}
        </span>
        <span className="text-[11px]" style={{ color: theme.text.opacity }}>
          {partner.apiRatePerMinute.toLocaleString('pt-BR')}/min
        </span>
      </div>
    )
  },
  {
    id: 'apiErrors',
    header: 'Erros API',
    align: 'right',
    cell: (partner) => (
      <span className="text-xs tabular-nums">{numero(partner.apiErrors)}</span>
    )
  },
  {
    id: 'apiLatencyP95Ms',
    header: 'p95',
    align: 'right',
    cell: (partner) => (
      <span className="text-xs tabular-nums">
        {partner.apiRequests ? `${numero(partner.apiLatencyP95Ms)} ms` : '—'}
      </span>
    )
  },
  {
    id: 'lastCallbackAt',
    header: 'Última atividade',
    cell: (partner) => (
      <div className="flex flex-col gap-0.5">
        <span className="text-xs whitespace-nowrap">
          callback: {dataHora(partner.lastCallbackAt)}
        </span>
        {/* O outro sentido tem data própria: um parceiro pode estar chamando a
            nossa API sem receber callback nenhum, e vice-versa. */}
        <span
          className="text-[11px] whitespace-nowrap"
          style={{ color: theme.text.opacity }}
        >
          API: {dataHora(partner.lastApiRequestAt)}
        </span>
        {/* "ativo" aqui é ter callback aceito na janela — não é estado de
            cadastro. */}
        {!partner.isActive && (
          <span className="text-[11px]" style={{ color: theme.text.opacity }}>
            sem sucesso na janela
          </span>
        )}
      </div>
    )
  },
  {
    id: 'problemCount',
    header: 'Problemas',
    cell: (partner) =>
      partner.problemCount ? (
        <StatusBadge tone="error">{numero(partner.problemCount)}</StatusBadge>
      ) : (
        <StatusBadge tone="success">0</StatusBadge>
      )
  }
]

/**
 * Uma linha por parceiro, com os dois sentidos lado a lado: o que disparamos
 * para ele (chamadas, erros, entregas) e o que ele dispara para nós (chamadas
 * de API, erros, latência). Tudo de uma requisição só ao /integrators.
 */
const PartnersTable: FC<PartnersTableProps> = ({ window }) => {
  const { theme } = useTheme()
  const { page, limit } = useMetricsPaging()

  const { partners, partnersInfo, loadingPartners, refreshingPartners } =
    useServicesGetIntegratorsMetrics({ window, page, limit })

  const cols = useMemo(() => columns(theme), [theme])

  return (
    <DataTable<IIntegratorSummary>
      columns={cols}
      data={partners}
      getRowKey={(partner) => String(partner.id)}
      loading={loadingPartners || refreshingPartners}
      paginationInfo={partnersInfo}
      minWidth={1180}
    />
  )
}

export { PartnersTable }
