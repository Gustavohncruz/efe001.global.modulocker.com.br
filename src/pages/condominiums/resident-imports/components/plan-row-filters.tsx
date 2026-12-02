import type { FC } from 'react'
import { IconBrandWhatsapp } from '@tabler/icons-react'
import { FilterButton } from '@/components/common'
import { Button, InputSearch } from '@/components/form'
import type { PlanRowFilter } from '../helpers/plan-rows'

const PILLS: { value: PlanRowFilter; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'invite', label: 'Convidar' },
  { value: 'existing', label: 'Já cadastrado' },
  { value: 'invited', label: 'Pendente' },
  { value: 'out', label: 'Fora' },
  { value: 'warning', label: 'Com aviso' }
]

interface PlanRowFiltersProps {
  direct: boolean
  filter: PlanRowFilter
  search: string
  onFilter: (filter: PlanRowFilter) => void
  onSearch: (search: string) => void
  whatsappPending?: number
  onConfirmWhatsappAll?: () => void
}

const PlanRowFilters: FC<PlanRowFiltersProps> = ({
  direct,
  filter,
  search,
  onFilter,
  onSearch,
  whatsappPending = 0,
  onConfirmWhatsappAll
}) => (
  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
    <div className="flex flex-wrap gap-2">
      {PILLS.map(({ value, label }) => (
        <FilterButton
          key={value}
          tone="tinted"
          size="md"
          active={filter === value}
          onClick={() => onFilter(value)}
        >
          {direct && value === 'invite' ? 'Cadastrar' : label}
        </FilterButton>
      ))}
    </div>

    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      {onConfirmWhatsappAll && whatsappPending > 0 && (
        <Button
          label={`Confirmar WhatsApp de todas (${whatsappPending})`}
          variant="outline"
          icon={<IconBrandWhatsapp size={16} />}
          onClick={onConfirmWhatsappAll}
        />
      )}

      <InputSearch
        className="md:max-w-xs"
        placeholder="Buscar por nome ou telefone"
        aria-label="Buscar por nome ou telefone"
        value={search}
        onChange={(event) => onSearch(event.target.value)}
      />
    </div>
  </div>
)

export { PlanRowFilters }
