import { useEffect, useMemo, useRef, useState } from 'react'
import { IconChevronDown, IconPlus, IconX } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { FilterDateField, MultiSelectSheet } from '@/components/common'
import { Button } from '@/components/form'
import { useBillingFilterOptions } from '../services'
import {
  FILTER_BY_OPTIONS,
  PERIOD_OPTIONS,
  type BillingFilterBy,
  type BillingFiltersValues,
  type BillingOption,
} from '../types'

interface InlineDropdownProps {
  label: string
  value: string
  options: { label: string; value: string }[]
  onSelect: (value: string) => void
}

const InlineDropdown = ({
  label,
  value,
  options,
  onSelect,
}: InlineDropdownProps) => {
  const { theme } = useTheme()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const current = options.find((option) => option.value === value)

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex cursor-pointer items-center gap-2 rounded-full border border-solid px-4 py-2 text-sm transition-colors"
        style={{
          borderColor: theme.border.secondary,
          backgroundColor: theme.background.secondary,
        }}
      >
        <span
          className="text-xs font-medium uppercase"
          style={{ color: theme.text.opacity }}
        >
          {label}
        </span>
        <span className="font-semibold" style={{ color: theme.text.primary }}>
          {current?.label ?? '—'}
        </span>
        <IconChevronDown
          size={14}
          className={open ? 'rotate-180 transition-transform' : 'transition-transform'}
          style={{ color: theme.text.opacity }}
        />
      </button>

      {open && (
        <div
          className="absolute left-0 top-full z-20 mt-1 min-w-full overflow-hidden rounded-md border border-solid shadow-lg"
          style={{
            backgroundColor: theme.background.secondary,
            borderColor: theme.border.secondary,
          }}
        >
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                onSelect(option.value)
                setOpen(false)
              }}
              className="flex w-full cursor-pointer items-center whitespace-nowrap border-none bg-transparent px-4 py-2 text-left text-sm transition-colors hover:bg-[#FF650008]"
              style={{
                color: theme.text.primary,
                backgroundColor:
                  option.value === value ? '#FF650015' : 'transparent',
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

interface BillingFiltersProps {
  value: BillingFiltersValues
  onChange: (value: BillingFiltersValues) => void
}

const BillingFilters = ({ value, onChange }: BillingFiltersProps) => {
  const { theme } = useTheme()
  const [sheetOpen, setSheetOpen] = useState(false)

  const { localsOptions, modulockersOptions } = useBillingFilterOptions()

  const currentOptions: BillingOption[] = useMemo(
    () =>
      value.filterBy === 'modulockerIds' ? modulockersOptions : localsOptions,
    [value.filterBy, localsOptions, modulockersOptions],
  )

  const entityLabel = value.filterBy === 'modulockerIds' ? 'modulocker' : 'local'

  const selectedChips = useMemo(
    () =>
      value.selectedIds
        .map((id) => currentOptions.find((option) => option.value === id))
        .filter((option): option is BillingOption => Boolean(option)),
    [value.selectedIds, currentOptions],
  )

  const isCustomPeriod = value.period === 'custom'

  // Sair de "Personalizado" descarta as datas: elas não valem para os demais
  // períodos e o backend recusa a combinação.
  const handlePeriod = (period: string) =>
    onChange({
      ...value,
      period: period as BillingFiltersValues['period'],
      startDate: period === 'custom' ? value.startDate : undefined,
      endDate: period === 'custom' ? value.endDate : undefined,
    })

  const handleFilterBy = (filterBy: string) =>
    onChange({
      ...value,
      filterBy: filterBy as BillingFilterBy,
      selectedIds: [],
    })

  const handleRemoveChip = (id: string) =>
    onChange({
      ...value,
      selectedIds: value.selectedIds.filter((item) => item !== id),
    })

  return (
    <>
      <div
        className="flex flex-col gap-3 rounded-xl border border-solid p-3"
        style={{
          backgroundColor: theme.background.secondary,
          borderColor: theme.border.secondary,
        }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <InlineDropdown
            label="Período"
            value={value.period}
            options={PERIOD_OPTIONS}
            onSelect={handlePeriod}
          />

          <InlineDropdown
            label="Filtrar"
            value={value.filterBy}
            options={FILTER_BY_OPTIONS}
            onSelect={handleFilterBy}
          />

          {isCustomPeriod && (
            <div className="flex flex-wrap items-center gap-2">
              <FilterDateField
                placeholder="Início"
                value={value.startDate}
                maxDate={value.endDate ?? new Date()}
                onChange={(date) =>
                  onChange({ ...value, startDate: date ?? undefined })
                }
              />
              <FilterDateField
                placeholder="Fim"
                value={value.endDate}
                minDate={value.startDate}
                maxDate={new Date()}
                showIcon={false}
                onChange={(date) =>
                  onChange({ ...value, endDate: date ?? undefined })
                }
              />
            </div>
          )}

          <Button
            label={`Adicionar ${entityLabel}`}
            icon={<IconPlus size={16} />}
            onClick={() => setSheetOpen(true)}
            className="ml-auto"
          />
        </div>

        {isCustomPeriod && (!value.startDate || !value.endDate) && (
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            Selecione a data de início e a de fim para consultar o período
            personalizado.
          </span>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <span
            className="text-xs font-medium uppercase"
            style={{ color: theme.text.opacity }}
          >
            {value.filterBy === 'modulockerIds' ? 'Modulockers' : 'Locais'}
          </span>

          {selectedChips.length === 0 ? (
            <span className="text-sm" style={{ color: theme.text.opacity }}>
              Nenhum selecionado
            </span>
          ) : (
            selectedChips.map((chip) => (
              <span
                key={chip.value}
                className="flex items-center gap-1 rounded-md border border-solid px-2 py-1 text-sm"
                style={{
                  borderColor: theme.decoration.main,
                  color: theme.decoration.main,
                  backgroundColor: theme.decoration.opacity,
                }}
              >
                {chip.label}
                <IconX
                  size={14}
                  className="cursor-pointer"
                  onClick={() => handleRemoveChip(chip.value)}
                />
              </span>
            ))
          )}
        </div>
      </div>

      <MultiSelectSheet
        open={sheetOpen}
        title={`Adicionar ${entityLabel}`}
        options={currentOptions}
        selected={value.selectedIds}
        searchPlaceholder={`Buscar ${entityLabel}...`}
        emptyText={`Nenhum ${entityLabel} encontrado`}
        onClose={() => setSheetOpen(false)}
        onConfirm={(selectedIds) => {
          onChange({ ...value, selectedIds })
          setSheetOpen(false)
        }}
      />
    </>
  )
}

export { BillingFilters }
