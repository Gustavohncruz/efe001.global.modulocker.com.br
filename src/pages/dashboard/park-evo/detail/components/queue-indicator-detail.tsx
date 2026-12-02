import { useState, type FC } from 'react'
import { IconCircleCheck, IconTool } from '@tabler/icons-react'
import { DataTable, EmptyState, SelectionToolbar } from '@/components/common'
import { useSelection } from '@/hooks/useSelection'
import type {
  IndicatorAction,
  PlatformActionResult,
  PlatformIndicator
} from '@/pages/dashboard/types'
import {
  ActionConfirmModal,
  DeliveryInboxDetail,
  itemColumns
} from '@/pages/dashboard/components'
import { useServicesRunParkEvoQueueAction } from '../../services'
import { useTheme } from '@/theme'

interface QueueIndicatorDetailProps {
  indicator: PlatformIndicator
  onChanged: () => void
}

const QueueIndicatorDetail: FC<QueueIndicatorDetailProps> = ({
  indicator,
  onChanged
}) => {
  const { theme } = useTheme()
  const { runQueueAction: runAction, runningQueueAction: runningAction } =
    useServicesRunParkEvoQueueAction()
  const [resultado, setResultado] = useState<PlatformActionResult | null>(null)
  const [pedido, setPedido] = useState<{
    action: IndicatorAction
    ids: string[]
  } | null>(null)

  const items = indicator.items
  const { selected, count, toggle, toggleAll, clear } = useSelection(
    items.map((item) => item.id)
  )

  const executar = async (
    action: string,
    ids: string[],
    params?: Record<string, string>
  ) => {
    const resposta = await runAction(indicator.key, action, ids, params)
    setPedido(null)
    setResultado(resposta)
    clear()
    onChanged()
  }

  const pedir = (actionKey: string, ids: string[]) => {
    const action = indicator.actions.find((entry) => entry.key === actionKey)
    if (action && (action.destructive || action.params?.length))
      setPedido({ action, ids })
    else executar(actionKey, ids)
  }

  const emLote = indicator.actions
    .filter((action) => action.available && action.batch)
    .map((action) => ({
      key: action.key,
      icon: <IconTool size={18} />,
      label: action.label,
      color: action.destructive ? ('error' as const) : ('primary' as const),
      onClick: () => pedir(action.key, selected)
    }))

  if (!items.length)
    return (
      <EmptyState
        message="Nenhum item deste Modulocker neste indicador"
        icon={<IconCircleCheck size={32} />}
      />
    )

  return (
    <div className="flex flex-col gap-3">
      {resultado && (
        <div
          className="flex flex-col gap-1 rounded-[13px] border p-3 text-[13px]"
          style={{
            borderColor: theme.border.secondary,
            color: theme.text.primary
          }}
        >
          <span>
            {resultado.succeeded} de {resultado.requested} item(ns) concluído(s)
          </span>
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
        actions={emLote}
      />

      <DataTable
        data={items}
        minWidth={1100}
        getRowKey={(item) => item.id}
        renderExpanded={
          items.some((item) => !!item.refs?.inboxId)
            ? (item) => <DeliveryInboxDetail item={item} />
            : undefined
        }
        columns={itemColumns({
          selectedItems: selected,
          onSelectItem: toggle,
          actions: indicator.actions,
          onRunAction: pedir,
          running: runningAction
        })}
      />

      {indicator.total !== null && indicator.total > items.length && (
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          Mostrando {items.length} de {indicator.total}.
        </span>
      )}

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
    </div>
  )
}

export { QueueIndicatorDetail }
