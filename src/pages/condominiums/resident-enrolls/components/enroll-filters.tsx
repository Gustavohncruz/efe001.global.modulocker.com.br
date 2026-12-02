import { useMemo, type FC } from 'react'
import { FilterButton, FilterDateField, FilterPanel } from '@/components/common'
import { useTheme } from '@/theme'
import { PageTitles } from '@/services/filters'
import { useEnumFilterOptions } from '@/hooks/useEnumFilterOptions'
import { useFilterKeys } from '@/hooks/useFilterKeys'
import { useDateRangeFilter } from '@/hooks/useDateRangeFilter'
import {
  optionLabel,
  type ActiveChip,
  type FilterOption
} from '@/helpers/filters'

const ALL_STATES = 'all'

const STATE_ATTRIBUTE = 'preEnrollAckState'
const STATE_EQUAL_KEY = `${STATE_ATTRIBUTE}[eq]`
const STATE_IN_KEY = `${STATE_ATTRIBUTE}[in]`
const STATE_KEYS = [STATE_EQUAL_KEY, STATE_IN_KEY]

const STATE_FALLBACK_OPTIONS: FilterOption[] = [
  { label: 'Aguardando aceite', value: 'waiting' },
  { label: 'Aceito', value: 'acked' },
  { label: 'Recusado', value: 'notAcked' }
]

const DATE_ATTRIBUTE = 'preEnrollCreatedAt'

export const ENROLL_PHONE_KEY = 'preEnrollPhone[like]'

interface EnrollFiltersProps {
  open: boolean
  resultsCount?: number
}

const EnrollFilters: FC<EnrollFiltersProps> = ({ open, resultsCount }) => {
  const { theme } = useTheme()
  const { activeFilters, setKeys } = useFilterKeys()

  const stateOptions = useEnumFilterOptions(
    PageTitles.CONDO_RESIDENT_ENROLLS,
    STATE_ATTRIBUTE,
    STATE_FALLBACK_OPTIONS
  )

  const stateDot: Record<string, string | undefined> = {
    waiting: theme.text.warning,
    acked: theme.text.success,
    notAcked: theme.text.error
  }

  const dateRange = useDateRangeFilter(DATE_ATTRIBUTE)

  const selectedStates = useMemo(() => {
    const raw =
      activeFilters?.[STATE_IN_KEY] ?? activeFilters?.[STATE_EQUAL_KEY]
    const parsed = raw ? String(raw).split(',').filter(Boolean) : []
    return parsed.length ? parsed : [ALL_STATES]
  }, [activeFilters])

  const statePills = useMemo<FilterOption[]>(
    () => [{ label: 'Todos', value: ALL_STATES }, ...stateOptions],
    [stateOptions]
  )

  const applyStates = (states: string[]) =>
    setKeys(
      STATE_KEYS,
      states.includes(ALL_STATES)
        ? undefined
        : {
            [states.length === 1 ? STATE_EQUAL_KEY : STATE_IN_KEY]:
              states.join(',')
          }
    )

  const handleSelectState = (value: string) => {
    if (value === ALL_STATES) {
      applyStates([ALL_STATES])
      return
    }

    const base = selectedStates.includes(ALL_STATES) ? [] : selectedStates
    const next = base.includes(value)
      ? base.filter((state) => state !== value)
      : [...base, value]

    applyStates(
      next.length === 0 || next.length === stateOptions.length
        ? [ALL_STATES]
        : next
    )
  }

  const activeChips: ActiveChip[] = [
    ...(selectedStates.includes(ALL_STATES)
      ? []
      : selectedStates.map((value) => ({
          id: `state-${value}`,
          label: `Situação: ${optionLabel(stateOptions, value)}`,
          onRemove: () => handleSelectState(value)
        }))),
    ...dateRange.chips
  ]

  return (
    <FilterPanel
      open={open}
      chips={activeChips}
      onClearAll={() => setKeys([...STATE_KEYS, ...dateRange.keys.all])}
      resultsCount={resultsCount}
      header={
        <div className="flex flex-wrap gap-2">
          {statePills.map(({ label, value }) => (
            <FilterButton
              key={value}
              active={selectedStates.includes(value)}
              dotColor={value === ALL_STATES ? undefined : stateDot[value]}
              onClick={() => handleSelectState(value)}
            >
              {label}
            </FilterButton>
          ))}
        </div>
      }
    >
      <div className="flex flex-wrap items-end gap-3 p-4">
        <FilterDateField
          placeholder="Criado de"
          value={dateRange.startDate}
          maxDate={dateRange.endDate ?? new Date()}
          onChange={(date) => dateRange.apply(date, dateRange.endDate)}
        />
        <FilterDateField
          placeholder="Até"
          value={dateRange.endDate}
          minDate={dateRange.startDate}
          maxDate={new Date()}
          onChange={(date) => dateRange.apply(dateRange.startDate, date)}
        />
      </div>
    </FilterPanel>
  )
}

export { EnrollFilters }
