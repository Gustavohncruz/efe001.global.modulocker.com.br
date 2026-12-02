import type { FC } from 'react'
import {
  FilterPills,
  FilterTextField,
  RefreshButton,
  StatusBadge,
  type FilterPillOption
} from '@/components/common'
import {
  IMPORT_FILTER,
  IMPORT_FILTER_LABEL,
  type ImportFilter
} from '../helpers'

/**
 * As pílulas recortam o que **já veio** — o leitor do ews027 casa `id` e `site`
 * exatos e não tem busca por nome, e o estado é derivado da pipeline, que o
 * catálogo não conhece. Escrever no filtro ativo mesmo assim mantém a seleção
 * na URL, como no resto da aplicação.
 */
const PILL_FILTERS: ImportFilter[] = [
  IMPORT_FILTER.NeedsYou,
  IMPORT_FILTER.Running,
  IMPORT_FILTER.Imported,
  IMPORT_FILTER.MigrationPending,
  IMPORT_FILTER.NotStarted
]

interface ImportToolbarProps {
  /** Quantos condomínios cada filtro alcança, sem a busca */
  counts: Record<ImportFilter, number>
  /** Quantos condomínios sobraram no recorte atual */
  count: number
  onRefresh: () => void
  refreshing?: boolean
  /** Intervalo da atualização automática, em segundos; `0` quando parada */
  liveSeconds?: number
}

const ImportToolbar: FC<ImportToolbarProps> = ({
  counts,
  count,
  onRefresh,
  refreshing,
  liveSeconds
}) => {
  const pills: FilterPillOption[] = PILL_FILTERS.map((value) => ({
    label: `${IMPORT_FILTER_LABEL[value]} (${counts[value]})`,
    attribute: 'importState',
    operator: 'eq',
    value
  }))

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <FilterPills
          allLabel={`${IMPORT_FILTER_LABEL[IMPORT_FILTER.All]} (${counts[IMPORT_FILTER.All]})`}
          options={pills}
        />
        <StatusBadge tone="default">{`${count} condomínios`}</StatusBadge>
      </div>

      <div className="flex items-center gap-3">
        {!!liveSeconds && (
          <StatusBadge dot tone="success">
            {`atualizando a cada ${liveSeconds}s`}
          </StatusBadge>
        )}
        <FilterTextField
          attribute="description"
          operator="like"
          placeholder="Buscar por nome, site ou CNPJ"
        />
        <RefreshButton onClick={onRefresh} loading={refreshing} />
      </div>
    </div>
  )
}

export { ImportToolbar }
