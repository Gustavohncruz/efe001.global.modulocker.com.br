import { useMemo, useState, type FC } from 'react'
import { IconChevronDown, IconChevronUp } from '@tabler/icons-react'
import {
  Collapse,
  FilterButton,
  FilterDateField,
  FilterPanel,
  FilterTextField,
  IconTextButton
} from '@/components/common'
import { Select } from '@/components/form'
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
import { formatPhone } from '@/utils'
import { RESIDENT_DEFAULT_FILTERS } from './resident-format'
import type { ICondominiumUnitResponse, ResidentPlatform } from '../../types'
import { useGetUnitKindsService, useGetUnitValuesService } from '../services'
import { useServicesCondoSelectOptions } from '../../helpers/condo-options'

const ALL_STATUS = 'all'

const STATUS_ATTRIBUTE = 'residentStatus'
const STATUS_EQUAL_KEY = `${STATUS_ATTRIBUTE}[eq]`
const STATUS_IN_KEY = `${STATUS_ATTRIBUTE}[in]`
const STATUS_KEYS = [STATUS_EQUAL_KEY, STATUS_IN_KEY]

const STATUS_FALLBACK_OPTIONS: FilterOption[] = [
  { label: 'Ativo', value: 'Active' },
  { label: 'Aguardando aceite', value: 'WaitingAgreement' },
  { label: 'Bloqueado', value: 'Blocked' },
  { label: 'Negado', value: 'Denied' },
  { label: 'Inativo', value: 'Inactive' },
  { label: 'Deletado', value: 'Deleted' }
]

const LEGACY_STATUS_OPTIONS: FilterOption[] = [
  { label: 'Ativo', value: 'Active' },
  { label: 'Aguardando aprovação', value: 'WaitingAgreement' },
  { label: 'Bloqueado', value: 'Blocked' }
]

export const RESIDENT_CONDO_KEY = 'residentCondoId[eq]'
const KIND_VALUE_KEY = 'residentKindValueIds[eq]'
const PHONE_KEY = 'residentPhone[like]'
const NAME_KEY = 'residentName[like]'
const UNIT_KEY = 'unit[like]'

const DATE_ATTRIBUTE = 'residentCreatedAt'

const CONDO_DEPENDENT_KEYS = [KIND_VALUE_KEY, UNIT_KEY]

const CLEARABLE_KEYS = [
  ...STATUS_KEYS,
  ...CONDO_DEPENDENT_KEYS,
  PHONE_KEY,
  NAME_KEY
]

/**
 * @param nodes árvore de unidades do condomínio
 * @param id complemento procurado
 * @returns os nós da raiz até o complemento; vazio quando não está na árvore
 */
const pathTo = (
  nodes: ICondominiumUnitResponse[] | undefined,
  id: string
): ICondominiumUnitResponse[] => {
  for (const node of nodes ?? []) {
    if (node.id === id) return [node]
    const below = pathTo(node.items, id)
    if (below.length) return [node, ...below]
  }
  return []
}

interface ResidentFiltersProps {
  open: boolean
  resultsCount?: number
  platform: ResidentPlatform
  scopedCondoId?: string
}

const ResidentFilters: FC<ResidentFiltersProps> = ({
  open,
  resultsCount,
  platform,
  scopedCondoId
}) => {
  const { theme } = useTheme()
  const { activeFilters, setKeys } = useFilterKeys()
  const [showAdvanced, setShowAdvanced] = useState(false)

  const isLegacy = platform === 'legacy'

  const newStatusOptions = useEnumFilterOptions(
    PageTitles.CONDO_RESIDENTS,
    STATUS_ATTRIBUTE,
    STATUS_FALLBACK_OPTIONS
  )
  const statusOptions = isLegacy ? LEGACY_STATUS_OPTIONS : newStatusOptions

  const statusDot: Record<string, string | undefined> = {
    Active: theme.text.success,
    WaitingAgreement: theme.text.warning,
    Blocked: theme.text.error,
    Denied: theme.text.error,
    Inactive: theme.text.opacity,
    Deleted: theme.text.opacity
  }

  const selectedCondo =
    scopedCondoId ?? (activeFilters?.[RESIDENT_CONDO_KEY] as string | undefined)

  const { condoOptions } = useServicesCondoSelectOptions(undefined, {
    enabled: !scopedCondoId && (open || Boolean(selectedCondo))
  })

  const { unitKinds } = useGetUnitKindsService(
    !isLegacy ? selectedCondo : undefined
  )
  const { unitValues } = useGetUnitValuesService(
    !isLegacy ? selectedCondo : undefined
  )

  const dateRange = useDateRangeFilter(DATE_ATTRIBUTE)

  const selectedStatus = useMemo(() => {
    const raw =
      activeFilters?.[STATUS_IN_KEY] ?? activeFilters?.[STATUS_EQUAL_KEY]
    const parsed = raw ? String(raw).split(',').filter(Boolean) : []
    return parsed.length ? parsed : [ALL_STATUS]
  }, [activeFilters])

  const statusPills = useMemo<FilterOption[]>(
    () => [{ label: 'Todos', value: ALL_STATUS }, ...statusOptions],
    [statusOptions]
  )

  const kindLabelById = useMemo(
    () => new Map(unitKinds.map((kind) => [kind.id, kind.value])),
    [unitKinds]
  )

  const selectedKindValue = activeFilters?.[KIND_VALUE_KEY] as
    | string
    | undefined

  const kindPath = useMemo(
    () => (selectedKindValue ? pathTo(unitValues, selectedKindValue) : []),
    [unitValues, selectedKindValue]
  )

  const kindLevels = useMemo(() => {
    const levels: { nodes: ICondominiumUnitResponse[]; selected?: string }[] =
      []
    let nodes: ICondominiumUnitResponse[] | undefined = unitValues
    let depth = 0

    while (nodes?.length) {
      const selected = kindPath[depth]
      levels.push({ nodes, selected: selected?.id })
      if (!selected) break
      nodes = selected.items
      depth += 1
    }

    return levels
  }, [unitValues, kindPath])

  const nodeLabel = (node: ICondominiumUnitResponse) =>
    `${kindLabelById.get(node.unitKindId) ?? ''} ${node.value}`.trim()

  const kindChipLabel = kindPath.map(nodeLabel).join(' · ')

  const phoneFilter = activeFilters?.[PHONE_KEY] as string | undefined
  const nameFilter = activeFilters?.[NAME_KEY] as string | undefined
  const unitFilter = activeFilters?.[UNIT_KEY] as string | undefined

  const applyStatus = (statuses: string[]) =>
    setKeys(
      STATUS_KEYS,
      statuses.includes(ALL_STATUS)
        ? undefined
        : {
            [statuses.length === 1 ? STATUS_EQUAL_KEY : STATUS_IN_KEY]:
              statuses.join(',')
          }
    )

  const handleSelectStatus = (value: string) => {
    if (value === ALL_STATUS) {
      applyStatus([ALL_STATUS])
      return
    }

    const base = selectedStatus.includes(ALL_STATUS) ? [] : selectedStatus
    const next = base.includes(value)
      ? base.filter((status) => status !== value)
      : [...base, value]

    applyStatus(
      next.length === 0 || next.length === statusOptions.length
        ? [ALL_STATUS]
        : next
    )
  }

  const applyCondo = (condoId?: string) =>
    setKeys(
      [RESIDENT_CONDO_KEY, ...CONDO_DEPENDENT_KEYS],
      condoId ? { [RESIDENT_CONDO_KEY]: condoId } : undefined
    )

  /**
   * @param depth nível da cascata que mudou
   * @param nodeId complemento escolhido; vazio volta ao nível anterior
   */
  const applyKindValue = (depth: number, nodeId: string) => {
    const value = nodeId || kindPath[depth - 1]?.id
    setKeys([KIND_VALUE_KEY], value ? { [KIND_VALUE_KEY]: value } : undefined)
  }

  const activeChips: ActiveChip[] = [
    ...(selectedStatus.includes(ALL_STATUS)
      ? []
      : selectedStatus.map((value) => ({
          id: `status-${value}`,
          label: `Status: ${optionLabel(statusOptions, value)}`,
          onRemove: () => handleSelectStatus(value)
        }))),
    ...(selectedCondo && !scopedCondoId
      ? [
          {
            id: RESIDENT_CONDO_KEY,
            label: `Condomínio: ${optionLabel(condoOptions, selectedCondo)}`,
            onRemove: () => applyCondo(undefined)
          }
        ]
      : []),
    ...dateRange.chips,
    ...(kindPath.length && !isLegacy
      ? [
          {
            id: KIND_VALUE_KEY,
            label: `Complemento: ${kindChipLabel}`,
            onRemove: () => setKeys([KIND_VALUE_KEY])
          }
        ]
      : []),
    ...(unitFilter && isLegacy
      ? [
          {
            id: UNIT_KEY,
            label: `Unidade: ${unitFilter}`,
            onRemove: () => setKeys([UNIT_KEY])
          }
        ]
      : []),
    ...(phoneFilter
      ? [
          {
            id: PHONE_KEY,
            label: `Telefone: ${formatPhone(phoneFilter) || phoneFilter}`,
            onRemove: () => setKeys([PHONE_KEY])
          }
        ]
      : []),
    ...(nameFilter
      ? [
          {
            id: NAME_KEY,
            label: `Nome: ${nameFilter}`,
            onRemove: () => setKeys([NAME_KEY])
          }
        ]
      : [])
  ]

  return (
    <FilterPanel
      open={open}
      chips={activeChips}
      onClearAll={() =>
        setKeys(
          [
            ...CLEARABLE_KEYS,
            ...dateRange.keys.all,
            ...(scopedCondoId ? [] : [RESIDENT_CONDO_KEY])
          ],
          RESIDENT_DEFAULT_FILTERS
        )
      }
      resultsCount={resultsCount}
      header={
        <div className="flex flex-wrap gap-2">
          {statusPills.map(({ label, value }) => (
            <FilterButton
              key={value}
              active={selectedStatus.includes(value)}
              dotColor={value === ALL_STATUS ? undefined : statusDot[value]}
              onClick={() => handleSelectStatus(value)}
            >
              {label}
            </FilterButton>
          ))}
        </div>
      }
    >
      <div className="flex flex-col p-4">
        <div className="flex flex-wrap items-end gap-3">
          {!scopedCondoId && (
            <div className="w-full sm:w-64">
              <Select
                label="Condomínio"
                placeholder="Todos da plataforma nova"
                value={selectedCondo ?? ''}
                onChange={(value) => applyCondo(value || undefined)}
                options={[
                  { value: '', label: 'Todos da plataforma nova' },
                  ...condoOptions
                ]}
                searchable
              />
            </div>
          )}
          <FilterDateField
            placeholder={isLegacy ? 'Alterado de' : 'Cadastrado de'}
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

          <div className="ml-auto flex h-10 items-center">
            <IconTextButton
              label="Filtros avançados"
              color="secondary"
              iconAlign="right"
              icon={
                showAdvanced ? (
                  <IconChevronUp size={16} />
                ) : (
                  <IconChevronDown size={16} />
                )
              }
              onClick={() => setShowAdvanced((prev) => !prev)}
            />
          </div>
        </div>

        <Collapse open={showAdvanced}>
          <div className="flex flex-col gap-4 pt-4">
            {isLegacy ? (
              <FilterTextField
                attribute="unit"
                operator="like"
                placeholder="Unidade"
                className="w-full sm:max-w-[280px]"
              />
            ) : (
              <div className="flex flex-wrap items-end gap-3">
                {selectedCondo ? (
                  kindLevels.map((level, depth) => {
                    const kindId = level.nodes[0]?.unitKindId
                    return (
                      <div className="w-full sm:w-48" key={depth}>
                        <Select
                          label={kindLabelById.get(kindId) || 'Complemento'}
                          placeholder="Todos"
                          value={level.selected ?? ''}
                          onChange={(value) => applyKindValue(depth, value)}
                          options={[
                            { value: '', label: 'Todos' },
                            ...level.nodes.map((node) => ({
                              value: node.id ?? '',
                              label: nodeLabel(node)
                            }))
                          ]}
                          searchable
                        />
                      </div>
                    )
                  })
                ) : (
                  <span
                    className="text-sm"
                    style={{ color: theme.text.opacity }}
                  >
                    Escolha um condomínio para filtrar por complemento.
                  </span>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-end gap-3">
              <FilterTextField
                attribute="residentPhone"
                operator="like"
                placeholder="Telefone"
                sanitize={(value) => value.replace(/\D/g, '')}
                className="w-full sm:max-w-[220px]"
              />
              <FilterTextField
                attribute="residentName"
                operator="like"
                placeholder="Nome"
                className="w-full sm:max-w-[280px]"
              />
            </div>
          </div>
        </Collapse>
      </div>
    </FilterPanel>
  )
}

export { ResidentFilters }
