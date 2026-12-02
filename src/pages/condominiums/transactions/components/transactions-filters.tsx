import { useMemo, useState, type FC } from 'react'
import dayjs from 'dayjs'
import {
  IconAccessible,
  IconChevronDown,
  IconChevronUp,
  IconMail,
  IconPackage,
  IconTemperature
} from '@tabler/icons-react'
import {
  Collapse,
  FilterButton,
  FilterDateField,
  FilterPanel
} from '@/components/common'
import { Select } from '@/components/form'
import { Label } from '@/components/form/label'
import { useTheme } from '@/theme'
import { PageTitles } from '@/services/filters'
import { useServicesCondoList } from '../../helpers/condo-options'
import { useEnumFilterOptions } from '@/hooks/useEnumFilterOptions'
import { useFilterKeys } from '@/hooks/useFilterKeys'
import { DOOR_ERRORS } from './door-error-icons'
import {
  betweenParts,
  dateRangeKeys,
  dateRangeValues,
  filterKey,
  formatChipDate,
  optionLabel,
  readDateRange,
  type ActiveChip,
  type FilterOption,
  type FilterValue
} from '@/helpers/filters'

// Pill especial que representa "todos os status".
const ALL_STATUS = 'all'

// Status: um único selecionado usa o operador "eq", múltiplos usam "in".
const STATUS_ATTRIBUTE = 'transactionState'
const STATUS_EQUAL_KEY = `${STATUS_ATTRIBUTE}[eq]`
const STATUS_IN_KEY = `${STATUS_ATTRIBUTE}[in]`
const STATUS_KEYS = [STATUS_EQUAL_KEY, STATUS_IN_KEY]

// Status retornados pelo backend que não devem ser exibidos como filtro.
const HIDDEN_STATUS = ['EXCEPTION_LEGACY_SYNC_FAILED', 'PURGED']

// Opções locais de status, usadas como fallback enquanto o endpoint de
// filtros não responde (ou quando ele não retorna enumLabels).
const STATUS_FALLBACK_OPTIONS: FilterOption[] = [
  { label: 'Criada', value: 'JUST_CREATED' },
  { label: 'Erro abertura', value: 'EXCEPTION_ON_DOOR_OPEN' },
  { label: 'Porta aberta', value: 'EXCEPTION_DOOR_LEFT_OPEN' },
  { label: 'Violação', value: 'EXCEPTION_TAMPERED' },
  { label: 'Aguard. retirada', value: 'WAITING_PICKUP' },
  { label: 'Retir. porta aberta', value: 'PICKED' },
  { label: 'Coletada', value: 'COLLECTED' },
  { label: 'Cancelada', value: 'CANCELED' },
  { label: 'Retirada', value: 'FINISHED' }
]

// Cor da bolinha de cada status exibida na pílula.
const STATUS_DOT: Record<string, string> = {
  JUST_CREATED: '#3B82F6',
  EXCEPTION_ON_DOOR_OPEN: '#FB2C36',
  EXCEPTION_DOOR_LEFT_OPEN: '#FFC107',
  EXCEPTION_TAMPERED: '#FB2C36',
  WAITING_PICKUP: '#FFC107',
  PICKED: '#27CE88',
  COLLECTED: '#27CE88',
  CANCELED: '#6F7A80',
  FINISHED: '#27CE88'
}

// Condomínio, modulocker, tamanho e número do box aplicam uma chave única cada.
const CONDO_FILTER_KEY = 'condoId[eq]'
const MODULOCKER_FILTER_KEY = 'mlSN[eq]'
const BOX_SIZE_FILTER_KEY = 'size[eq]'
const BOX_TAG_FILTER_KEY = 'tag[eq]'

const BOX_SIZE_OPTIONS: FilterOption[] = [
  { label: 'P', value: 'P' },
  { label: 'M', value: 'M' },
  { label: 'G', value: 'G' },
  { label: 'GG', value: 'GG' },
  { label: 'XG', value: 'XG' }
]

// Etiquetas exibidas como botões individuais de seleção múltipla; cada uma
// é um atributo booleano próprio, aplicado como `atributo[eq]=true`.
const tagFilters = [
  { label: 'Acessível', attribute: 'isHandi', Icon: IconAccessible },
  { label: 'Térmico', attribute: 'isThermal', Icon: IconTemperature },
  { label: 'IFood', attribute: 'isIfood', Icon: IconPackage },
  { label: 'Complemento', attribute: 'deliveryByUnit', Icon: IconMail }
] as const

const tagFilterKey = (attribute: string) => filterKey(attribute, 'eq')

// Chaves do período de entrega (data de criação).
const DATE_KEYS_BY_OP = dateRangeKeys('createdAt')
const DATE_KEYS = DATE_KEYS_BY_OP.all

// Campos de data por evento, exibidos um abaixo do outro após as etiquetas.
const dateFieldFilters = [
  { label: 'Coletada', attribute: 'collectedAt', status: 'COLLECTED' },
  {
    label: 'Retirada com porta aberta',
    attribute: 'pickedAt',
    status: 'PICKED'
  },
  { label: 'Retirada', attribute: 'pickedAt', status: 'FINISHED' },
  { label: 'Cancelada', attribute: 'canceledAt', status: 'CANCELED' }
] as const

const dateFieldBetweenKey = (attribute: string) =>
  filterKey(attribute, 'between')
const dateFieldGteKey = (attribute: string) => filterKey(attribute, 'gte')
const dateFieldKeys = (attribute: string) => [
  dateFieldBetweenKey(attribute),
  dateFieldGteKey(attribute)
]

// Filtro aplicado a um campo de data por evento. Com a data inicial
// (createdAt) selecionada usa `between`; sem ela, usa `gte`.
const dateFieldFilter = (
  attribute: string,
  eventDate: Date,
  rangeStart?: Date | null
): Record<string, FilterValue> =>
  rangeStart
    ? {
        [dateFieldBetweenKey(attribute)]: [
          dayjs(rangeStart).startOf('day').toISOString(),
          dayjs(eventDate).endOf('day').toISOString()
        ]
      }
    : {
        [dateFieldGteKey(attribute)]: dayjs(eventDate)
          .startOf('day')
          .toISOString()
      }

// Falha de abertura da porta: uma selecionada usa "eq"; as duas usam "in", que
// o backend resolve como união (falha na entrega OU na retirada).
const DOOR_ERROR_EQUAL_KEY = filterKey('doorError', 'eq')
const DOOR_ERROR_IN_KEY = filterKey('doorError', 'in')
const DOOR_ERROR_KEYS = [DOOR_ERROR_EQUAL_KEY, DOOR_ERROR_IN_KEY]

// Vencidas: o backend não persiste um estado "expirada" — vencida é a encomenda
// que passou de `expiresAt` sem ter sido concluída, o mesmo critério do campo
// `expired` que cada linha traz na resposta.
const EXPIRES_AT_FILTER_KEY = filterKey('expiresAt', 'lte')
const FINISHED_FILTER_KEY = filterKey('finished', 'eq')
const OVERDUE_KEYS = [EXPIRES_AT_FILTER_KEY, FINISHED_FILTER_KEY]

// "Expiradas" entra na mesma fileira dos status, mas não é um `transactionState`:
// é exclusiva com eles, porque filtra por outros atributos.
const OVERDUE_PILL = 'overdue'
const OVERDUE_DOT = '#FB2C36'

// Todas as chaves de filtro gerenciadas pelo painel, removidas pelo "Limpar".
const CLEARABLE_KEYS = [
  ...STATUS_KEYS,
  CONDO_FILTER_KEY,
  MODULOCKER_FILTER_KEY,
  BOX_SIZE_FILTER_KEY,
  BOX_TAG_FILTER_KEY,
  ...tagFilters.map(({ attribute }) => tagFilterKey(attribute)),
  ...DATE_KEYS,
  ...dateFieldFilters.flatMap(({ attribute }) => dateFieldKeys(attribute)),
  ...OVERDUE_KEYS,
  ...DOOR_ERROR_KEYS
]

interface TransactionsFiltersProps {
  open: boolean
  /** Total de encomendas do resultado atual (exibido como "N resultados"). */
  resultsCount?: number
}

/**
 * Painel de filtros de encomendas exibido inline, logo abaixo da busca. A
 * visibilidade é controlada pela página (prop `open`); com filtros ativos, a
 * linha de chips permanece visível mesmo fechado.
 */
const TransactionsFilters: FC<TransactionsFiltersProps> = ({
  open,
  resultsCount
}) => {
  const { theme } = useTheme()
  const { activeFilters, setKeys: setFilterKeys } = useFilterKeys()

  const statusOptions = useEnumFilterOptions(
    PageTitles.TRANSACTIONS,
    STATUS_ATTRIBUTE,
    STATUS_FALLBACK_OPTIONS,
    { hiddenValues: HIDDEN_STATUS }
  )

  // A lista (pesada) de condomínios é buscada quando o painel abre ou quando
  // já há filtro de condomínio/modulocker aplicado (para resolver os rótulos
  // dos chips). O SWR mantém o resultado em cache entre aberturas.
  const condosEnabled =
    open ||
    Boolean(activeFilters?.[CONDO_FILTER_KEY]) ||
    Boolean(activeFilters?.[MODULOCKER_FILTER_KEY])
  const { condos } = useServicesCondoList({ enabled: condosEnabled })

  const [showAdvanced, setShowAdvanced] = useState(false)

  const statusPills = useMemo<FilterOption[]>(
    () => [
      { label: 'Todos', value: ALL_STATUS },
      ...statusOptions,
      { label: 'Expirada', value: OVERDUE_PILL }
    ],
    [statusOptions]
  )

  const selectedStatus = useMemo(() => {
    const raw =
      activeFilters?.[STATUS_IN_KEY] ?? activeFilters?.[STATUS_EQUAL_KEY]
    const parsed = raw ? String(raw).split(',').filter(Boolean) : []
    return parsed.length ? parsed : [ALL_STATUS]
  }, [activeFilters])

  const selectedCondo = activeFilters?.[CONDO_FILTER_KEY] as string | undefined
  const selectedModulocker = activeFilters?.[MODULOCKER_FILTER_KEY] as
    | string
    | undefined
  const selectedBoxSize = activeFilters?.[BOX_SIZE_FILTER_KEY] as
    | string
    | undefined
  const selectedBoxTag = activeFilters?.[BOX_TAG_FILTER_KEY] as
    | string
    | undefined

  const overdueSelected =
    Boolean(activeFilters?.[EXPIRES_AT_FILTER_KEY]) &&
    String(activeFilters?.[FINISHED_FILTER_KEY]) === 'false'

  // "Expirada" soma-se aos status selecionados; "Todos" só fica aceso quando
  // não há nenhuma pílula escolhida.
  const selectedPills = useMemo(() => {
    const statuses = selectedStatus.includes(ALL_STATUS) ? [] : selectedStatus
    const pills = overdueSelected ? [...statuses, OVERDUE_PILL] : statuses
    return pills.length ? pills : [ALL_STATUS]
  }, [overdueSelected, selectedStatus])

  const selectedTags = useMemo(
    () =>
      tagFilters
        .map(({ attribute }) => attribute)
        .filter((attribute) => activeFilters?.[tagFilterKey(attribute)]),
    [activeFilters]
  )

  const selectedDoorErrors = useMemo(() => {
    const raw =
      activeFilters?.[DOOR_ERROR_IN_KEY] ?? activeFilters?.[DOOR_ERROR_EQUAL_KEY]
    return raw ? String(raw).split(',').filter(Boolean) : []
  }, [activeFilters])

  const [startDate, endDate] = useMemo<(Date | undefined)[]>(() => {
    const [start, end] = readDateRange(activeFilters, DATE_KEYS_BY_OP)
    if (start || end) return [start, end]

    // Sem período próprio: o início pode ter sido absorvido pelo `between` de
    // uma data por evento (ver `dateFieldFilter`).
    const eventBetween = dateFieldFilters
      .map(({ attribute }) => activeFilters?.[dateFieldBetweenKey(attribute)])
      .find(Boolean)
    const [absorbedStart] = betweenParts(eventBetween)
    return [absorbedStart ? new Date(absorbedStart) : undefined, undefined]
  }, [activeFilters])

  const selectedDateFields = useMemo<Record<string, Date | undefined>>(
    () =>
      Object.fromEntries(
        dateFieldFilters.map(({ status, attribute }) => {
          if (!selectedStatus.includes(status)) return [status, undefined]
          const between = activeFilters?.[dateFieldBetweenKey(attribute)]
          if (between) {
            const [, end] = betweenParts(between)
            return [status, end ? new Date(end) : undefined]
          }
          const gte = activeFilters?.[dateFieldGteKey(attribute)]
          return [status, gte ? new Date(String(gte)) : undefined]
        })
      ),
    [activeFilters, selectedStatus]
  )

  const condoOptions = useMemo<FilterOption[]>(
    () =>
      condos.map(({ id, name, description }) => ({
        value: id,
        label: name || description
      })),
    [condos]
  )

  const modulockerOptions = useMemo<FilterOption[]>(() => {
    const condo = condos.find(({ id }) => id === selectedCondo)
    return (condo?.modulockers ?? []).map(({ serialNumber, description }) => ({
      value: serialNumber,
      label: description || serialNumber
    }))
  }, [condos, selectedCondo])

  const restoreCreatedAt = (
    removedStatuses: string[]
  ): Record<string, string> => {
    const stillActive = dateFieldFilters.some(
      ({ status }) =>
        !removedStatuses.includes(status) && selectedDateFields[status]
    )
    return !stillActive && startDate
      ? { [DATE_KEYS_BY_OP.gte]: dayjs(startDate).startOf('day').toISOString() }
      : {}
  }

  /**
   * @param clearOverdue remove também a pílula "Expirada" — só o "Todos" faz
   * isso; os demais status convivem com ela
   */
  const applyStatusFilter = (statuses: string[], clearOverdue = false) => {
    const isAll = statuses.includes(ALL_STATUS)

    const droppedFields = dateFieldFilters.filter(
      ({ status }) =>
        selectedDateFields[status] && (isAll || !statuses.includes(status))
    )

    const retainedAttributes = new Set(
      dateFieldFilters
        .filter(
          ({ status }) =>
            selectedDateFields[status] && !isAll && statuses.includes(status)
        )
        .map(({ attribute }) => attribute)
    )

    const droppedDateKeys = droppedFields
      .filter(({ attribute }) => !retainedAttributes.has(attribute))
      .flatMap(({ attribute }) => dateFieldKeys(attribute))

    setFilterKeys(
      [
        ...STATUS_KEYS,
        ...droppedDateKeys,
        ...(clearOverdue ? OVERDUE_KEYS : [])
      ],
      {
        ...(isAll
          ? {}
          : {
              [statuses.length === 1 ? STATUS_EQUAL_KEY : STATUS_IN_KEY]:
                statuses.join(',')
            }),
        ...restoreCreatedAt(droppedFields.map(({ status }) => status))
      }
    )
  }

  const toggleOverdueFilter = () =>
    setFilterKeys(
      OVERDUE_KEYS,
      overdueSelected
        ? undefined
        : {
            [EXPIRES_AT_FILTER_KEY]: dayjs().toISOString(),
            [FINISHED_FILTER_KEY]: 'false'
          }
    )

  const applyCondoFilter = (condoId?: string) =>
    setFilterKeys(
      [CONDO_FILTER_KEY, MODULOCKER_FILTER_KEY],
      condoId ? { [CONDO_FILTER_KEY]: condoId } : undefined
    )

  const applyModulockerFilter = (serialNumber?: string) =>
    setFilterKeys(
      [MODULOCKER_FILTER_KEY],
      serialNumber ? { [MODULOCKER_FILTER_KEY]: serialNumber } : undefined
    )

  const applyBoxSizeFilter = (size?: string) =>
    setFilterKeys(
      [BOX_SIZE_FILTER_KEY],
      size ? { [BOX_SIZE_FILTER_KEY]: size } : undefined
    )

  const applyBoxTagFilter = (tag?: string) => {
    const normalized = (tag ?? '').replace(/\D/g, '')
    setFilterKeys(
      [BOX_TAG_FILTER_KEY],
      normalized ? { [BOX_TAG_FILTER_KEY]: normalized } : undefined
    )
  }

  const applyDateFieldFilter = (fieldStatus: string, date?: Date | null) => {
    const field = dateFieldFilters.find(({ status }) => status === fieldStatus)
    if (!field) return
    const { attribute, status } = field
    const keys = dateFieldKeys(attribute)

    if (!date) {
      const sharedStatuses = dateFieldFilters
        .filter((other) => other.attribute === attribute)
        .map((other) => other.status)
      setFilterKeys(keys, restoreCreatedAt(sharedStatuses))
      return
    }

    const base = selectedStatus.includes(ALL_STATUS) ? [] : selectedStatus
    const statuses = base.includes(status) ? base : [...base, status]

    setFilterKeys([...keys, ...DATE_KEYS, ...STATUS_KEYS], {
      ...dateFieldFilter(attribute, date, startDate),
      ...(statuses.length
        ? {
            [statuses.length === 1 ? STATUS_EQUAL_KEY : STATUS_IN_KEY]:
              statuses.join(',')
          }
        : {})
    })
  }

  const toggleTagFilter = (attribute: string) => {
    const key = tagFilterKey(attribute)
    setFilterKeys([key], activeFilters?.[key] ? undefined : { [key]: 'true' })
  }

  const toggleDoorErrorFilter = (value: string) => {
    const next = selectedDoorErrors.includes(value)
      ? selectedDoorErrors.filter((selected) => selected !== value)
      : [...selectedDoorErrors, value]

    setFilterKeys(
      DOOR_ERROR_KEYS,
      next.length
        ? {
            [next.length === 1 ? DOOR_ERROR_EQUAL_KEY : DOOR_ERROR_IN_KEY]:
              next.join(',')
          }
        : undefined
    )
  }

  const applyDateFilter = (start?: Date | null, end?: Date | null) => {
    const activeEventFields = dateFieldFilters.filter(
      ({ status }) => selectedDateFields[status]
    )
    const eventRanges = Object.assign(
      {},
      ...activeEventFields.map(({ attribute, status }) =>
        dateFieldFilter(attribute, selectedDateFields[status] as Date, start)
      )
    )

    // Com datas por evento ativas o período é reescrito dentro delas.
    const createdAtFilter: Record<string, FilterValue> =
      activeEventFields.length
        ? {}
        : dateRangeValues(DATE_KEYS_BY_OP, start, end)

    setFilterKeys(
      [
        ...DATE_KEYS,
        ...activeEventFields.flatMap(({ attribute }) =>
          dateFieldKeys(attribute)
        )
      ],
      { ...createdAtFilter, ...eventRanges }
    )
  }

  const handleSelectStatus = (value: string) => {
    if (value === ALL_STATUS) {
      applyStatusFilter([ALL_STATUS], true)
      return
    }

    if (value === OVERDUE_PILL) {
      toggleOverdueFilter()
      return
    }

    const base = selectedStatus.includes(ALL_STATUS) ? [] : selectedStatus
    const next = base.includes(value)
      ? base.filter((status) => status !== value)
      : [...base, value]

    applyStatusFilter(
      next.length === 0 || next.length === statusOptions.length
        ? [ALL_STATUS]
        : next
    )
  }

  const handleClearAll = () => setFilterKeys(CLEARABLE_KEYS)

  const activeChips: ActiveChip[] = [
    ...(selectedPills.includes(ALL_STATUS)
      ? []
      : selectedPills.map((value) => ({
          id: value,
          label: `Status: ${optionLabel(statusPills, value)}`,
          onRemove: () => handleSelectStatus(value)
        }))),
    ...(selectedCondo
      ? [
          {
            id: CONDO_FILTER_KEY,
            label: `Condomínio: ${optionLabel(condoOptions, selectedCondo)}`,
            onRemove: () => applyCondoFilter(undefined)
          }
        ]
      : []),
    ...(selectedModulocker
      ? [
          {
            id: MODULOCKER_FILTER_KEY,
            label: `Modulocker: ${optionLabel(modulockerOptions, selectedModulocker)}`,
            onRemove: () => applyModulockerFilter(undefined)
          }
        ]
      : []),
    ...(selectedBoxSize
      ? [
          {
            id: BOX_SIZE_FILTER_KEY,
            label: `Box: ${optionLabel(BOX_SIZE_OPTIONS, selectedBoxSize)}`,
            onRemove: () => applyBoxSizeFilter(undefined)
          }
        ]
      : []),
    ...(selectedBoxTag
      ? [
          {
            id: BOX_TAG_FILTER_KEY,
            label: `Nº do Box: ${selectedBoxTag}`,
            onRemove: () => applyBoxTagFilter(undefined)
          }
        ]
      : []),
    ...selectedTags.map((attribute) => ({
      id: tagFilterKey(attribute),
      label: `Etiqueta: ${
        tagFilters.find((tag) => tag.attribute === attribute)?.label ??
        attribute
      }`,
      onRemove: () => toggleTagFilter(attribute)
    })),
    ...DOOR_ERRORS.filter(({ value }) => selectedDoorErrors.includes(value)).map(
      ({ value, label }) => ({
        id: `doorError-${value}`,
        label,
        onRemove: () => toggleDoorErrorFilter(value)
      })
    ),
    ...(startDate
      ? [
          {
            id: DATE_KEYS_BY_OP.gte,
            label: `De: ${formatChipDate(startDate)}`,
            onRemove: () => applyDateFilter(undefined, endDate)
          }
        ]
      : []),
    ...(endDate
      ? [
          {
            id: DATE_KEYS_BY_OP.lte,
            label: `Até: ${formatChipDate(endDate)}`,
            onRemove: () => applyDateFilter(startDate, undefined)
          }
        ]
      : []),
    ...dateFieldFilters
      .filter(({ status }) => selectedDateFields[status])
      .map(({ status, label }) => ({
        id: `dateField-${status}`,
        label: `${label}: ${formatChipDate(selectedDateFields[status])}`,
        onRemove: () => applyDateFieldFilter(status, undefined)
      }))
  ]

  return (
    <FilterPanel
      open={open}
      chips={activeChips}
      onClearAll={handleClearAll}
      resultsCount={resultsCount}
      header={
        /* Status: pílulas flutuam acima do painel */
        <div className="flex flex-wrap gap-2">
          {statusPills.map(({ label, value }) => (
            <FilterButton
              key={value}
              active={selectedPills.includes(value)}
              dotColor={
                value === ALL_STATUS
                  ? undefined
                  : value === OVERDUE_PILL
                    ? OVERDUE_DOT
                    : STATUS_DOT[value]
              }
              onClick={() => handleSelectStatus(value)}
            >
              {label}
            </FilterButton>
          ))}
        </div>
      }
    >
      <div className="flex flex-col p-4">
        {/* Condomínio (+ modulocker), tamanho, número do box e avançados */}
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-full sm:w-56">
            <Select
              label="Condomínio"
              placeholder="Todos"
              value={selectedCondo ?? ''}
              onChange={(v) => applyCondoFilter(v || undefined)}
              options={[{ value: '', label: 'Todos' }, ...condoOptions]}
              searchable
            />
          </div>
          {selectedCondo && (
            <div className="w-full sm:w-56">
              <Select
                label="Modulocker"
                placeholder="Todos"
                value={selectedModulocker ?? ''}
                onChange={(v) => applyModulockerFilter(v || undefined)}
                options={[{ value: '', label: 'Todos' }, ...modulockerOptions]}
                searchable
              />
            </div>
          )}
          <div className="w-full sm:w-40">
            <Select
              label="Tamanho do Box"
              placeholder="Todos"
              value={selectedBoxSize ?? ''}
              onChange={(v) => applyBoxSizeFilter(v || undefined)}
              options={[{ value: '', label: 'Todos' }, ...BOX_SIZE_OPTIONS]}
            />
          </div>
          <div className="flex w-full flex-col sm:w-32">
            <Label label="Nº do Box" />
            <input
              inputMode="numeric"
              placeholder="Ex.: 53"
              value={selectedBoxTag ?? ''}
              onChange={(e) => applyBoxTagFilter(e.target.value)}
              className="h-10 w-full rounded-md border px-3 text-sm outline-none focus:border-[#FF6500]"
              style={{
                borderColor: theme.border.secondary,
                color: theme.text.primary
              }}
            />
          </div>

          {/* Toggle dos filtros avançados (à direita) */}
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            className="ml-auto inline-flex h-10 cursor-pointer items-center gap-1 rounded-md border px-3 text-sm font-medium transition hover:opacity-80 active:scale-95"
            style={{
              borderColor: theme.border.secondary,
              color: theme.text.primary
            }}
          >
            Filtros avançados
            {showAdvanced ? (
              <IconChevronUp size={16} />
            ) : (
              <IconChevronDown size={16} />
            )}
          </button>
        </div>

        <Collapse open={showAdvanced}>
          <div className="flex flex-col gap-4 pt-4">
            {/* Etiquetas + período de entrega */}
            <div className="flex flex-wrap items-end gap-3">
              {tagFilters.map(({ label, attribute, Icon }) => (
                <FilterButton
                  key={attribute}
                  active={selectedTags.includes(attribute)}
                  startIcon={<Icon size={14} />}
                  onClick={() => toggleTagFilter(attribute)}
                >
                  {label}
                </FilterButton>
              ))}
              {DOOR_ERRORS.map(({ value, label, Icon }) => (
                <FilterButton
                  key={value}
                  active={selectedDoorErrors.includes(value)}
                  startIcon={<Icon size={14} />}
                  onClick={() => toggleDoorErrorFilter(value)}
                >
                  {label}
                </FilterButton>
              ))}
              <FilterDateField
                placeholder="Entrega"
                value={startDate}
                maxDate={endDate ?? new Date()}
                onChange={(date) => applyDateFilter(date, endDate)}
              />
            </div>

            {/* Datas por evento */}
            <div className="flex flex-col gap-2">
              {dateFieldFilters.map(({ label, status }) => (
                <FilterDateField
                  key={status}
                  placeholder={label}
                  value={selectedDateFields[status]}
                  minDate={startDate}
                  onChange={(date) => applyDateFieldFilter(status, date)}
                  className="w-56"
                />
              ))}
            </div>
          </div>
        </Collapse>
      </div>
    </FilterPanel>
  )
}

export { TransactionsFilters }
