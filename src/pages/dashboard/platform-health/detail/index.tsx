import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  IconAlertTriangle,
  IconCircleCheck,
  IconTool
} from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  DataTable,
  EmptyState,
  RefreshButton,
  SelectionToolbar
} from '@/components/common'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useSelection } from '@/hooks/useSelection'
import { useTheme, withAlpha } from '@/theme'
import type {
  IndicatorAction,
  PlatformActionResult
} from '@/pages/dashboard/types'
import {
  ActionConfirmModal,
  DeliveryInboxDetail,
  itemColumns,
  severityLabel
} from '@/pages/dashboard/components'
import {
  useServicesGetPlatformIndicator,
  useServicesRunPlatformAction
} from '../services'
import { formatTotal, sourceLabel } from '../helpers'
import { FINISH_NOTICE } from '@/helpers/platform-notifications'

/**
 * As ações que avisam no sininho quando os itens terminam: o reenvio do ews003
 * e o "tentar sincronizar de novo" do ews033.
 */
const FINISH_NOTICE_ACTIONS = ['resend', 'retry-sync']

const PlatformIndicatorDetail = () => {
  const { theme } = useTheme()
  const { key = '' } = useParams()

  const [resultado, setResultado] = useState<PlatformActionResult | null>(null)
  const [pedido, setPedido] = useState<{
    action: IndicatorAction
    ids: string[]
  } | null>(null)

  const { indicator, loadingIndicator, refreshingIndicator, refreshIndicator } =
    useServicesGetPlatformIndicator(key)
  const fetchingIndicator = loadingIndicator || refreshingIndicator

  const { runAction, runningAction } = useServicesRunPlatformAction()

  const items = useMemo(() => indicator?.items ?? [], [indicator])

  const { selected, count, toggle, toggleAll, clear } = useSelection(
    items.map((item) => item.id)
  )

  const executar = async (
    action: string,
    ids: string[],
    params?: Record<string, string>
  ) => {
    const resposta = await runAction(key, action, ids, params)

    setPedido(null)
    setResultado(resposta)
    clear()
    await refreshIndicator()
  }

  const pedir = (actionKey: string, ids: string[]) => {
    const action = indicator?.actions.find((entry) => entry.key === actionKey)
    if (action && (action.destructive || action.params?.length))
      setPedido({ action, ids })
    else executar(actionKey, ids)
  }

  const comDetalhe = items.some((item) => !!item.refs?.inboxId)

  const acoesEmLote = (indicator?.actions ?? [])
    .filter((action) => action.available && action.batch)
    .map((action) => ({
      key: action.key,
      icon: <IconTool size={18} />,
      label: action.label,
      color: action.destructive ? ('error' as const) : ('primary' as const),
      onClick: () => pedir(action.key, selected)
    }))

  const indisponiveis = (indicator?.actions ?? []).filter(
    (action) => !action.available
  )

  const header = childHeader(commonHeaders.dashboard.platformHealth, {
    title: indicator?.title ?? 'Indicador',
    goBack: '/dashboards/platform-health',
    extraCrumbs: [indicator?.title ?? 'Indicador']
  })

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <div className="mx-auto w-full text-left" style={{ maxWidth: 1600 }}>
          <div className="flex flex-col gap-4">
            <div className="flex flex-row flex-wrap items-center justify-between gap-3">
              <span
                className="text-[13px] font-medium"
                style={{ color: theme.text.opacity }}
              >
                {indicator
                  ? `${indicator.description} · ${formatTotal(indicator.total)} item(ns) · ${severityLabel[indicator.severity]} · ${sourceLabel[indicator.source]}`
                  : 'Carregando o indicador'}
              </span>
              <RefreshButton
                onClick={() => refreshIndicator()}
                loading={fetchingIndicator}
              />
            </div>

            {indicator?.unavailable && (
              <div
                className="flex items-center gap-2 rounded-[10px] border px-3 py-2 text-[13px]"
                style={{
                  borderColor: withAlpha(theme.text.warning, 0.5),
                  color: theme.text.warning
                }}
              >
                <IconAlertTriangle size={18} />
                Não foi possível apurar este indicador:{' '}
                {indicator.unavailableReason}
              </div>
            )}

            {indisponiveis.map((action) => (
              <div
                key={action.key}
                className="rounded-[13px] border p-3 text-[13px]"
                style={{
                  backgroundColor: theme.background.secondary,
                  borderColor: theme.border.secondary,
                  color: theme.text.opacity
                }}
              >
                <strong>{action.label}</strong> não está disponível aqui:{' '}
                {action.unavailableReason}
              </div>
            ))}

            {resultado && (
              <div
                className="flex flex-col gap-1 rounded-[13px] border p-3 text-[13px]"
                style={{
                  backgroundColor: theme.background.secondary,
                  borderColor: theme.border.secondary,
                  color: theme.text.primary
                }}
              >
                <div className="flex items-center gap-2">
                  <IconCircleCheck size={18} />
                  {resultado.succeeded} de {resultado.requested} item(ns)
                  reparado(s)
                </div>
                {resultado.succeeded > 0 &&
                  FINISH_NOTICE_ACTIONS.includes(resultado.action) && (
                    <span className="text-xs">{FINISH_NOTICE}</span>
                  )}
                {resultado.results
                  .filter((item) => !item.success)
                  .map((item) => (
                    <span
                      key={item.id}
                      className="text-xs"
                      style={{ color: theme.text.error }}
                    >
                      {item.id}: {item.message}
                    </span>
                  ))}
              </div>
            )}

            <SelectionToolbar
              total={items.length}
              selectedCount={count}
              onToggleAll={toggleAll}
              actions={acoesEmLote}
            />

            {!loadingIndicator && !items.length ? (
              <EmptyState
                message={
                  indicator?.unavailable
                    ? 'Sem dados para listar'
                    : 'Nenhum item problemático neste indicador'
                }
                icon={<IconCircleCheck size={32} />}
              />
            ) : (
              <DataTable
                data={items}
                loading={fetchingIndicator}
                minWidth={1280}
                getRowKey={(item) => item.id}
                renderExpanded={
                  comDetalhe
                    ? (item) => <DeliveryInboxDetail item={item} />
                    : undefined
                }
                columns={itemColumns({
                  selectedItems: selected,
                  onSelectItem: toggle,
                  actions: indicator?.actions ?? [],
                  onRunAction: pedir,
                  running: runningAction
                })}
              />
            )}

            {indicator &&
              indicator.total !== null &&
              indicator.total > items.length && (
                <span className="text-xs" style={{ color: theme.text.opacity }}>
                  Mostrando {items.length} de {indicator.total}. Reparar os
                  listados e atualizar traz os próximos.
                </span>
              )}
          </div>
        </div>

        {pedido && (
          <ActionConfirmModal
            action={pedido.action}
            items={items.filter((item) => pedido.ids.includes(item.id))}
            running={runningAction}
            onConfirm={(params) =>
              executar(pedido.action.key, pedido.ids, params)
            }
            onClose={() => setPedido(null)}
          />
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export { PlatformIndicatorDetail }
export default PlatformIndicatorDetail
