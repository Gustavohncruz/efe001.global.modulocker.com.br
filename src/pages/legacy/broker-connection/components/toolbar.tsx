import { useMemo, useState, type FC } from 'react'
import {
  IconFileTypeCsv,
  IconFileTypeXls,
  IconServer2,
  IconX,
} from '@tabler/icons-react'
import {
  FilterDateRangeField,
  FilterPills,
  IconButton,
  MultiSelectSheet,
  RefreshButton,
  Tooltip,
  type MultiSelectOption,
} from '@/components/common'
import { useListingFilters } from '@/contexts/filters-context'
import { fromYmd, toYmd } from '@/helpers/filters'
import { useTheme } from '@/theme'
import type { BrokerExportType } from '../../types'
import {
  dayPart,
  PERIOD_FROM,
  PERIOD_TO,
  SERIAL_KEY,
  splitCsv,
} from './filter-keys'

const CONNECTION_PILLS = [
  {
    label: 'Conectado',
    attribute: 'isConnected',
    operator: 'eq',
    value: 'true',
  },
  {
    label: 'Desconectado',
    attribute: 'isConnected',
    operator: 'eq',
    value: 'false',
  },
]

interface BrokerConnectionToolbarProps {
  modulockerOptions: MultiSelectOption[]
  onRefresh: () => void
  onExport: (type: BrokerExportType) => void
  loading?: boolean
}

const BrokerConnectionToolbar: FC<BrokerConnectionToolbarProps> = ({
  modulockerOptions,
  onRefresh,
  onExport,
  loading,
}) => {
  const { theme } = useTheme()
  const { activeFilters, setActiveFilters } = useListingFilters()

  const [serialsOpen, setSerialsOpen] = useState(false)

  const selectedSerials = useMemo(
    () => splitCsv(activeFilters[SERIAL_KEY]),
    [activeFilters]
  )

  const from = dayPart(activeFilters[PERIOD_FROM])
  const to = dayPart(activeFilters[PERIOD_TO])

  const setSerials = (values: string[]) => {
    setActiveFilters((prev: Record<string, unknown>) => {
      const next: Record<string, unknown> = { ...prev, offset: 0 }
      if (values.length) next[SERIAL_KEY] = values.join(',')
      else delete next[SERIAL_KEY]
      return next
    })
  }

  const setPeriod = (nextFrom: string, nextTo: string) => {
    setActiveFilters((prev: Record<string, unknown>) => {
      const next: Record<string, unknown> = { ...prev, offset: 0 }
      if (nextFrom) next[PERIOD_FROM] = nextFrom
      else delete next[PERIOD_FROM]
      // `lte` precisa fechar o dia inteiro, senão o próprio dia fica de fora.
      if (nextTo) next[PERIOD_TO] = `${nextTo}T23:59:59`
      else delete next[PERIOD_TO]
      return next
    })
  }

  const serialLabel = (serial: string) =>
    modulockerOptions.find((option) => option.value === serial)?.label ?? serial

  const chips: { label: string; onRemove: () => void }[] = []
  if (selectedSerials.length > 3) {
    chips.push({
      label: `${selectedSerials.length} modulockers`,
      onRemove: () => setSerials([]),
    })
  } else {
    selectedSerials.forEach((serial) =>
      chips.push({
        label: serialLabel(serial),
        onRemove: () =>
          setSerials(selectedSerials.filter((item) => item !== serial)),
      })
    )
  }
  if (from || to) {
    chips.push({
      label: `Período: ${from || '…'} → ${to || '…'}`,
      onRemove: () => setPeriod('', ''),
    })
  }

  return (
    <div
      className="flex flex-col gap-3 rounded-xl border p-3"
      style={{ borderColor: theme.border.secondary }}
    >
      <div className="flex flex-wrap items-end gap-2">
        <button
          type="button"
          onClick={() => setSerialsOpen(true)}
          className="inline-flex h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors sm:w-auto sm:justify-start"
          style={{
            borderColor: selectedSerials.length
              ? theme.decoration.main
              : theme.border.secondary,
            color: selectedSerials.length
              ? theme.decoration.main
              : theme.text.primary,
          }}
        >
          <IconServer2 size={16} />
          Modulocker
          {selectedSerials.length > 0 && (
            <span
              className="flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-bold text-white"
              style={{ backgroundColor: theme.decoration.main }}
            >
              {selectedSerials.length}
            </span>
          )}
        </button>

        <FilterDateRangeField
          startDate={fromYmd(from) ?? undefined}
          endDate={fromYmd(to) ?? undefined}
          onChange={(start, end) =>
            setPeriod(toYmd(start ?? undefined), toYmd(end ?? undefined))
          }
          fieldClassName="w-full sm:w-40"
        />

        <div className="ml-auto flex items-center gap-1">
          <Tooltip text="Exportar Excel">
            <IconButton onClick={() => onExport('excel')}>
              <IconFileTypeXls size={18} style={{ color: theme.text.primary }} />
            </IconButton>
          </Tooltip>
          <Tooltip text="Exportar CSV">
            <IconButton onClick={() => onExport('csv')}>
              <IconFileTypeCsv size={18} style={{ color: theme.text.primary }} />
            </IconButton>
          </Tooltip>
          <RefreshButton onClick={onRefresh} loading={loading} />
        </div>
      </div>

      <FilterPills options={CONNECTION_PILLS} allLabel="Todos" />

      {chips.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-2 border-t pt-3"
          style={{ borderColor: theme.border.secondary }}
        >
          {chips.map((chip, index) => (
            <span
              key={`${chip.label}-${index}`}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium"
              style={{
                backgroundColor: theme.decoration.opacity,
                color: theme.decoration.main,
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
            onClick={() => {
              setSerials([])
              setPeriod('', '')
            }}
            className="cursor-pointer text-xs font-medium"
            style={{ color: theme.text.opacity }}
          >
            Limpar tudo
          </button>
        </div>
      )}

      <MultiSelectSheet
        open={serialsOpen}
        title="Selecionar Modulockers"
        options={modulockerOptions}
        selected={selectedSerials}
        searchPlaceholder="Buscar modulocker..."
        onClose={() => setSerialsOpen(false)}
        onConfirm={(values) => {
          setSerials(values)
          setSerialsOpen(false)
        }}
      />
    </div>
  )
}

export { BrokerConnectionToolbar }
