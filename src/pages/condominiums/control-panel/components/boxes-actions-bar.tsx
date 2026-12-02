import type { FC } from 'react'
import {
  IconCircleCheck,
  IconCircleX,
  IconLock,
  IconRestore,
  IconZoomCheck
} from '@tabler/icons-react'
import { SelectionToolbar } from '@/components/common'
import type { IBoxRow } from '../types'

interface BoxesActionsBarProps {
  rows: IBoxRow[]
  selected: IBoxRow[]
  onToggleAll: () => void
  onBlock: () => void
  onUnblock: () => void
  onNormalize: () => void
  onCancel: () => void
  onInspect: () => void
}

/**
 * @param rows boxes exibidos; cada ação só fica disponível quando vale para
 * todos os selecionados (porta do legado)
 */
const BoxesActionsBar: FC<BoxesActionsBarProps> = ({
  rows,
  selected,
  onToggleAll,
  onBlock,
  onUnblock,
  onNormalize,
  onCancel,
  onInspect
}) => {
  const actions = [
    {
      key: 'block',
      icon: <IconLock size={18} />,
      label: 'Bloquear',
      color: 'error' as const,
      available: selected.every((box) => box.enrolled && !box.blocked),
      onClick: onBlock
    },
    {
      key: 'unblock',
      icon: <IconCircleCheck size={18} />,
      label: 'Desbloquear',
      color: 'success' as const,
      available: selected.every((box) => box.enrolled && box.blocked),
      onClick: onUnblock
    },
    {
      key: 'normalize',
      icon: <IconRestore size={18} />,
      label: 'Normalizar Box',
      color: 'primary' as const,
      available: selected.every((box) => box.tampered),
      onClick: onNormalize
    },
    {
      key: 'cancel',
      icon: <IconCircleX size={18} />,
      label: 'Cancelar Transação',
      color: 'warning' as const,
      available: selected.every((box) => box.businessState === 'IN_USE'),
      onClick: onCancel
    },
    {
      key: 'inspect',
      icon: <IconZoomCheck size={18} />,
      label: 'Abrir para inspeção',
      color: 'primary' as const,
      available: selected.every((box) => box.enrolled && !box.delivery),
      onClick: onInspect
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
