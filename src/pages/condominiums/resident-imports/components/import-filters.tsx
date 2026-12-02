import { useMemo, type FC } from 'react'
import { IconBuildingCommunity } from '@tabler/icons-react'
import {
  FilterButton,
  FilterDateRangeField,
  FilterPanel,
  SelectSheet,
  type SelectSheetOption
} from '@/components/common'
import { Label } from '@/components/form'
import { useTheme } from '@/theme'
import { PageTitles } from '@/services/filters'
import { useDateRangeFilter } from '@/hooks/useDateRangeFilter'
import { useEnumFilterOptions } from '@/hooks/useEnumFilterOptions'
import { useFilterKeys } from '@/hooks/useFilterKeys'
import { filterKey, optionLabel, type ActiveChip } from '@/helpers/filters'
import type { ResidentImportStage } from '../../types'
import { STAGE_OPTIONS, STAGE_TONE, toneColor } from '../constants'

const STAGE_ATTRIBUTE = 'importStage'
const STAGE_EQUAL_KEY = filterKey(STAGE_ATTRIBUTE, 'eq')
const STAGE_IN_KEY = filterKey(STAGE_ATTRIBUTE, 'in')
const STAGE_KEYS = [STAGE_EQUAL_KEY, STAGE_IN_KEY]

const CONDO_KEY = filterKey('importCondoId', 'eq')

const DATE_ATTRIBUTE = 'importCreatedAt'

interface ImportFiltersProps {
  open: boolean
  resultsCount?: number
  condoOptions: SelectSheetOption[]
  loadingCondos?: boolean
  showCondo: boolean
}

const ImportFilters: FC<ImportFiltersProps> = ({
  open,
  resultsCount,
  condoOptions,
  loadingCondos,
  showCondo
}) => {
  const { theme } = useTheme()
  const { activeFilters, setKeys } = useFilterKeys()

  const stageOptions = useEnumFilterOptions(
    PageTitles.CONDO_RESIDENT_IMPORTS,
    STAGE_ATTRIBUTE,
    STAGE_OPTIONS
  )

  const {
    keys: dateKeys,
    startDate,
    endDate,
    apply: applyDate,
    chips: dateChips
  } = useDateRangeFilter(DATE_ATTRIBUTE)

  const selectedStages = useMemo(() => {
    const raw =
      activeFilters?.[STAGE_IN_KEY] ?? activeFilters?.[STAGE_EQUAL_KEY]
    return raw ? String(raw).split(',').filter(Boolean) : []
  }, [activeFilters])

  const selectedCondo = showCondo
    ? (activeFilters?.[CONDO_KEY] as string | undefined)
    : undefined

  const applyStages = (stages: string[]) =>
    setKeys(
      STAGE_KEYS,
      stages.length
        ? {
            [stages.length === 1 ? STAGE_EQUAL_KEY : STAGE_IN_KEY]:
              stages.join(',')
          }
        : undefined
    )

  const toggleStage = (value: string) => {
    const next = selectedStages.includes(value)
      ? selectedStages.filter((stage) => stage !== value)
      : [...selectedStages, value]

    applyStages(next.length === stageOptions.length ? [] : next)
  }

  const applyCondo = (condoId?: string) =>
    setKeys([CONDO_KEY], condoId ? { [CONDO_KEY]: condoId } : undefined)

  const stageDot = (value: string) => {
    const tone = STAGE_TONE[value as ResidentImportStage]
    return tone ? toneColor(tone, theme) : undefined
  }

  const activeChips: ActiveChip[] = [
    ...selectedStages.map((value) => ({
      id: `${STAGE_ATTRIBUTE}-${value}`,
      label: `Estado: ${optionLabel(stageOptions, value)}`,
      onRemove: () => toggleStage(value)
    })),
    ...(selectedCondo
      ? [
          {
            id: CONDO_KEY,
            label: `Condomínio: ${
              condoOptions.find(({ value }) => value === selectedCondo)
                ?.title ?? selectedCondo
            }`,
            onRemove: () => applyCondo(undefined)
          }
        ]
      : []),
    ...dateChips
  ]

  return (
    <FilterPanel
      open={open}
      chips={activeChips}
      onClearAll={() => setKeys([...STAGE_KEYS, CONDO_KEY, ...dateKeys.all])}
      resultsCount={resultsCount}
      header={
        <div className="flex flex-wrap gap-2">
          <FilterButton
            active={!selectedStages.length}
            onClick={() => applyStages([])}
          >
            Todos
          </FilterButton>
          {stageOptions.map(({ label, value }) => (
            <FilterButton
              key={value}
              active={selectedStages.includes(value)}
              dotColor={stageDot(value)}
              onClick={() => toggleStage(value)}
            >
              {label}
            </FilterButton>
          ))}
        </div>
      }
    >
      <div className="flex flex-wrap items-end gap-3 p-4">
        {showCondo && (
          <div className="flex w-full flex-col sm:w-72">
            <Label label="Condomínio" />
            <SelectSheet
              value={selectedCondo ?? ''}
              options={[
                { value: '', title: 'Todos os condomínios' },
                ...condoOptions
              ]}
              onChange={(value) => applyCondo(value || undefined)}
              icon={<IconBuildingCommunity size={16} />}
              size="xs"
              sheetTitle="Selecionar condomínio"
              placeholder="Todos os condomínios"
              searchPlaceholder="Buscar por nome ou endereço..."
              countLabel={() =>
                `${condoOptions.length} condomínios disponíveis`
              }
              emptyText="Nenhum condomínio encontrado"
              loading={loadingCondos}
            />
          </div>
        )}

        <FilterDateRangeField
          label="Enviada entre"
          startDate={startDate}
          endDate={endDate}
          onChange={applyDate}
        />
      </div>
    </FilterPanel>
  )
}

export { ImportFilters }
