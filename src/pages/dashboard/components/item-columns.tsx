import { Button, Checkbox } from '@/components/form'
import { StatusBadge, Tooltip, type DataTableColumn } from '@/components/common'
import type { IndicatorAction, IndicatorItem } from '@/pages/dashboard/types'
import {
  formatIndicatorAge,
  severityBadgeTone,
  severityLabel
} from './indicator-labels'

const MONO = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }

interface ItemColumnsOptions {
  selectedItems: string[]
  onSelectItem: (id: string) => void
  actions: IndicatorAction[]
  onRunAction: (action: string, ids: string[]) => void
  running: boolean
}

export const itemColumns = (
  options: ItemColumnsOptions
): DataTableColumn<IndicatorItem>[] => [
  {
    id: 'selecao',
    header: '',
    width: 48,
    cell: (item) => (
      <div onClick={(event) => event.stopPropagation()}>
        <Tooltip text="Selecionar" direction="right">
          <Checkbox
            checked={options.selectedItems.includes(item.id)}
            onCheck={() => options.onSelectItem(item.id)}
          />
        </Tooltip>
      </div>
    )
  },
  {
    id: 'item',
    header: 'Item',
    width: 280,
    cell: (item) => (
      <div className="flex flex-col items-start gap-0.5 text-left">
        <span className="text-sm font-semibold" style={MONO}>
          {item.label}
        </span>
        <span className="text-xs opacity-70">{item.description ?? '-'}</span>
      </div>
    )
  },
  {
    id: 'gravidade',
    header: 'Gravidade',
    width: 130,
    cell: (item) => (
      <StatusBadge tone={severityBadgeTone[item.severity]} dot>
        {severityLabel[item.severity]}
      </StatusBadge>
    )
  },
  {
    id: 'idade',
    header: 'Há',
    width: 90,
    cell: (item) => (
      <span className="text-sm">{formatIndicatorAge(item.ageSeconds)}</span>
    )
  },
  {
    id: 'detalhes',
    header: 'Detalhes',
    cell: (item) => (
      <div className="flex flex-col gap-0.5 text-left text-xs">
        {item.details.map((detail) => (
          <span key={detail.label} className="opacity-70">
            {detail.label}: {detail.value}
          </span>
        ))}
      </div>
    )
  },
  {
    id: 'acoes',
    header: 'Ações',
    width: 260,
    cell: (item) => {
      const applicable = options.actions.filter(
        (action) => action.available && item.actions.includes(action.key)
      )

      if (!applicable.length) {
        return <span className="text-xs opacity-70">Sem reparo direto</span>
      }

      return (
        <div
          className="flex flex-wrap gap-2"
          onClick={(event) => event.stopPropagation()}
        >
          {applicable.map((action) => (
            <Tooltip key={action.key} text={action.description} direction="top">
              <Button
                label={action.label}
                size="sm"
                variant="outline"
                disabled={options.running}
                onClick={() => options.onRunAction(action.key, [item.id])}
              />
            </Tooltip>
          ))}
        </div>
      )
    }
  }
]
