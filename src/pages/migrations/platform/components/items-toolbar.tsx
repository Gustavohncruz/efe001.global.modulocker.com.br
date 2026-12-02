import type { FC } from 'react'
import {
  FilterPills,
  FilterTextField,
  type FilterPillOption
} from '@/components/common'
import { useTheme } from '@/theme'
import {
  PLATFORM_MIGRATION_ITEM_STATE_LABELS,
  PlatformMigrationItemState
} from '../../types'

// Ordem de exibição dos filtros (segue o fluxo do ciclo de vida do item).
const STATE_PILLS: FilterPillOption[] = [
  PlatformMigrationItemState.pending,
  PlatformMigrationItemState.notified,
  PlatformMigrationItemState.inProgress,
  PlatformMigrationItemState.success,
  PlatformMigrationItemState.failed
].map((state) => ({
  label: PLATFORM_MIGRATION_ITEM_STATE_LABELS[state],
  attribute: 'itemState',
  operator: 'eq',
  value: state
}))

interface ItemsToolbarProps {
  total: number
}

/**
 * Recorte da lista de dispositivos. As pills e a busca escrevem no filtro ativo
 * (`itemState[eq]`, `serialNumber[like]`) — a filtragem acontece no servidor,
 * junto com a paginação.
 */
const ItemsToolbar: FC<ItemsToolbarProps> = ({ total }) => {
  const { theme } = useTheme()

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-base font-semibold">
          Dispositivos{' '}
          <span style={{ color: theme.text.opacity }}>({total})</span>
        </h2>
        <FilterPills allLabel="Todos" options={STATE_PILLS} />
      </div>

      <FilterTextField
        attribute="serialNumber"
        operator="like"
        placeholder="Buscar serial..."
      />
    </div>
  )
}

export { ItemsToolbar }
