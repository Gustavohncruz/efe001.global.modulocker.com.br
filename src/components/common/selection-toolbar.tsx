import type { FC, ReactNode } from 'react'
import { IconChecks } from '@tabler/icons-react'
import { IconTextButton } from './icon-text-button'
import { useTheme } from '@/theme'

type SelectionActionColor =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'error'
  | 'warning'

interface SelectionAction {
  key: string
  icon: ReactNode
  label: string
  color?: SelectionActionColor
  available?: boolean
  onClick: () => void
}

interface SelectionToolbarProps {
  total: number
  selectedCount: number
  onToggleAll: () => void
  actions?: SelectionAction[]
}

/**
 * @param total quantidade de itens selecionáveis exibidos; zero esconde a barra
 * @param selectedCount quantidade selecionada, anexada à label de cada ação
 * @param actions ações em massa; a de `available: false` não é renderizada
 */
const SelectionToolbar: FC<SelectionToolbarProps> = ({
  total,
  selectedCount,
  onToggleAll,
  actions = []
}) => {
  const { isMobile } = useTheme()

  if (total === 0) return null

  const allSelected = selectedCount === total

  return (
    <div className="flex flex-wrap items-center gap-2">
      <IconTextButton
        icon={<IconChecks size={18} />}
        label={allSelected ? 'Desmarcar todas' : 'Selecionar todas'}
        color={allSelected ? 'secondary' : 'primary'}
        onClick={onToggleAll}
      />
      {selectedCount > 0 &&
        actions
          .filter(({ available = true }) => available)
          .map(({ key, icon, label, color, onClick }) => (
            <IconTextButton
              key={key}
              icon={icon}
              label={
                isMobile ? `(${selectedCount})` : `${label} (${selectedCount})`
              }
              color={color}
              onClick={onClick}
            />
          ))}
    </div>
  )
}

export { SelectionToolbar }
export type { SelectionAction, SelectionActionColor }
