import type { FC } from 'react'
import { IconCircleX, IconRestore } from '@tabler/icons-react'
import { SelectionToolbar } from '@/components/common'
import type { ILegacyControlPanelBoxes } from '../../types'

const NORMALIZABLE_STATUS = [6, 8]

interface BoxesActionsBarProps {
  rows: ILegacyControlPanelBoxes[]
  selected: ILegacyControlPanelBoxes[]
  onToggleAll: () => void
  onNormalize: () => void
  onCancel: () => void
}

/**
 * @param rows boxes exibidos; cada ação só fica disponível quando vale para
 * todos os selecionados
 */
const BoxesActionsBar: FC<BoxesActionsBarProps> = ({
  rows,
  selected,
  onToggleAll,
  onNormalize,
  onCancel
}) => {
  const actions = [
    {
      key: 'normalize',
      icon: <IconRestore size={18} />,
      label: 'Normalizar Box',
      color: 'primary' as const,
      available: selected.every((box) =>
        NORMALIZABLE_STATUS.includes(box.status)
      ),
      onClick: onNormalize
    },
    {
      key: 'cancel',
      icon: <IconCircleX size={18} />,
      label: 'Cancelar Transação',
      color: 'warning' as const,
      available: selected.every((box) => !!box.transaction),
      onClick: onCancel
    }
  ]

  return (
    <SelectionToolbar
      total={rows.length}
      selectedCount={selected.length}
      onToggleAll={onToggleAll}
      actions={actions}
    />
  )
}

export { BoxesActionsBar }
