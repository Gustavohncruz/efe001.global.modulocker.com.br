import { type FC, useMemo, useState } from 'react'
import {
  IconFileTypeCsv,
  IconFileTypePdf,
  IconFileTypeXls,
  IconFilter,
  IconServer2,
  IconX
} from '@tabler/icons-react'
import {
  IconButton,
  MultiSelectSheet,
  type MultiSelectOption,
  RefreshButton,
  Tooltip
} from '@/components/common'
import { SearchContainer } from '@/components/form'
import { useListingFilters } from '@/contexts/filters-context'
import {
  useGetCondoModulockers,
  useGetEventSearchFilters
} from '@/services/condominiums'
import debounce from '@/helpers/debounce'
import { searchInputValue } from '@/helpers/filters'
import { useTheme } from '@/theme'
import type { EventExportType } from '../types'
import { CATEGORY_ORDER, getEventMeta } from '../meta/events-meta'

const TYPES_KEY = 'event[in]'
const SERIAL_KEY = 'serialNumber[in]'

const splitCsv = (v: unknown): string[] =>
  v ? String(v).split(',').filter(Boolean) : []

interface FilterButtonProps {
  icon: React.ReactNode
  label: string
  count: number
  onClick: () => void
}

const FilterButton: FC<FilterButtonProps> = ({ icon, label, count, onClick }) => {
  const { theme } = useTheme()
  const active = count > 0
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-[38px] cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors"
      style={{
        borderColor: active ? theme.decoration.main : theme.border.secondary,
        color: active ? theme.decoration.main : theme.text.primary
      }}
    >
      {icon}
      {label}
      {active && (
        <span
          className="flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-bold text-white"
          style={{ backgroundColor: theme.decoration.main }}
        >
          {count}
        </span>
      )}
    </button>
  )
}

interface EventsToolbarProps {
  onRefresh: () => void
  loading?: boolean
  onExport: (type: EventExportType) => void
}

const EventsToolbar: FC<EventsToolbarProps> = ({
  onRefresh,
  loading,
  onExport
}) => {
  const { theme } = useTheme()
  const { activeFilters, setActiveFilters, setActiveSearchFilterNoRegex } =
    useListingFilters()

  const { data: filtersMeta } = useGetEventSearchFilters()
  const { data: modulockersData } = useGetCondoModulockers({
    limit: 500,
    offset: 0
  })

  const [typesOpen, setTypesOpen] = useState(false)
  const [serialsOpen, setSerialsOpen] = useState(false)

  const selectedTypes = splitCsv(activeFilters[TYPES_KEY])
  const selectedSerials = splitCsv(activeFilters[SERIAL_KEY])

  // Opções do filtro de tipos, agrupadas/ordenadas por categoria.
  const typeOptions = useMemo<MultiSelectOption[]>(() => {
    const eventFilter = filtersMeta?.filters?.find(
      (f) => f.attribute === 'event'
    )
    const humanize = eventFilter?.humanize ?? {}
    const values = eventFilter?.enumValues ?? Object.keys(humanize)
    return values
      .map((key) => ({
        value: key,
        label: humanize[key] ?? key,
        _catIndex: CATEGORY_ORDER.indexOf(getEventMeta(key).category)
      }))
      .sort(
        (a, b) => a._catIndex - b._catIndex || a.label.localeCompare(b.label)
      )
      .map(({ value, label }) => ({ value, label }))
  }, [filtersMeta])

  const modulockerOptions = useMemo<MultiSelectOption[]>(
    () =>
      (modulockersData?.data ?? []).map((device) => ({
        value: device.serialNumber,
        label: `${(device.mlGroup?.ownerDescription || device.serialNumber).toUpperCase()} · ${device.serialNumber}`
      })),
    [modulockersData]
  )

  const initialSearch = searchInputValue(activeFilters.search)

  const debouncedSearch = useMemo(
    () =>
      debounce((e: React.ChangeEvent<HTMLInputElement>) => {
        setActiveSearchFilterNoRegex(encodeURIComponent(e.target.value))
      }),
    [setActiveSearchFilterNoRegex]
  )

  const setMultiFilter = (key: string, values: string[]) => {
    setActiveFilters((prev: Record<string, unknown>) => {
      const next: Record<string, unknown> = { ...prev, offset: 0 }
      if (values.length) next[key] = values.join(',')
      else delete next[key]
      return next
    })
  }

  const typeLabel = (key: string) =>
    typeOptions.find((t) => t.value === key)?.label ?? key

  const chips: { label: string; onRemove: () => void }[] = []
  if (selectedTypes.length > 3) {
    chips.push({
      label: `${selectedTypes.length} tipos`,
      onRemove: () => setMultiFilter(TYPES_KEY, [])
    })
  } else {
    selectedTypes.forEach((t) =>
      chips.push({
        label: typeLabel(t),
        onRemove: () =>
          setMultiFilter(TYPES_KEY, selectedTypes.filter((x) => x !== t))
      })
    )
  }
  if (selectedSerials.length > 3) {
    chips.push({
      label: `${selectedSerials.length} modulockers`,
      onRemove: () => setMultiFilter(SERIAL_KEY, [])
    })
  } else {
    selectedSerials.forEach((s) =>
      chips.push({
        label: s,
        onRemove: () =>
          setMultiFilter(SERIAL_KEY, selectedSerials.filter((x) => x !== s))
      })
    )
  }

  const clearAll = () => {
    setMultiFilter(TYPES_KEY, [])
    setMultiFilter(SERIAL_KEY, [])
  }

  return (
    <div
      className="flex flex-col gap-3 rounded-xl border p-3"
      style={{ borderColor: theme.border.secondary }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <SearchContainer
          className="w-auto min-w-[240px] flex-1"
          placeholder="Buscar por evento, serial, modulocker ou condomínio…"
          defaultValue={initialSearch}
          onChange={debouncedSearch}
        />

        <FilterButton
          icon={<IconFilter size={16} />}
          label="Tipos"
          count={selectedTypes.length}
          onClick={() => setTypesOpen(true)}
        />
        <FilterButton
          icon={<IconServer2 size={16} />}
          label="Modulocker"
          count={selectedSerials.length}
          onClick={() => setSerialsOpen(true)}
        />

        <div className="flex items-center gap-1">
          <Tooltip text="Exportar Excel">
            <IconButton onClick={() => onExport('xlsx')}>
              <IconFileTypeXls size={18} />
            </IconButton>
          </Tooltip>
          <Tooltip text="Exportar CSV">
            <IconButton onClick={() => onExport('csv')}>
              <IconFileTypeCsv size={18} />
            </IconButton>
          </Tooltip>
          <Tooltip text="Exportar PDF">
            <IconButton onClick={() => onExport('pdf')}>
              <IconFileTypePdf size={18} />
            </IconButton>
          </Tooltip>
          <RefreshButton onClick={onRefresh} loading={loading} />
        </div>
      </div>

      {chips.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-2 border-t pt-3"
          style={{ borderColor: theme.border.secondary }}
        >
          {chips.map((chip, i) => (
            <span
              key={`${chip.label}-${i}`}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium"
              style={{
                backgroundColor: theme.decoration.opacity,
                color: theme.decoration.main
              }}
            >
              {chip.label}
              <button
                type="button"
                onClick={chip.onRemove}
                className="flex cursor-pointer items-center"
              >
                <IconX size={13} />
              </button>
            </span>
          ))}
          <button
            type="button"
            onClick={clearAll}
            className="cursor-pointer text-xs font-medium"
            style={{ color: theme.text.opacity }}
          >
            Limpar tudo
          </button>
        </div>
      )}

      <MultiSelectSheet
        open={typesOpen}
        title="Tipos de evento"
        options={typeOptions}
        selected={selectedTypes}
        searchPlaceholder="Buscar tipo de evento..."
        onClose={() => setTypesOpen(false)}
        onConfirm={(values) => {
          setMultiFilter(TYPES_KEY, values)
          setTypesOpen(false)
        }}
      />
      <MultiSelectSheet
        open={serialsOpen}
        title="Selecionar Modulocker"
        options={modulockerOptions}
        selected={selectedSerials}
        searchPlaceholder="Buscar modulocker..."
        onClose={() => setSerialsOpen(false)}
        onConfirm={(values) => {
          setMultiFilter(SERIAL_KEY, values)
          setSerialsOpen(false)
        }}
      />
    </div>
  )
}

export { EventsToolbar }
