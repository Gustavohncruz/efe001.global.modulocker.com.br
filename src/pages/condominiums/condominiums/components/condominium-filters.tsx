import type { FC } from 'react'
import { IconKey, IconPower } from '@tabler/icons-react'
import {
  FilterButton,
  FilterDateRangeField,
  FilterPanel,
  FilterTextField
} from '@/components/common'
import { formatCNPJ, unmaskCNPJ } from '@/utils'
import { Select } from '@/components/form'
import { Label } from '@/components/form/label'
import { useTheme } from '@/theme'
import { PageTitles } from '@/services/filters'
import { useDateRangeFilter } from '@/hooks/useDateRangeFilter'
import { useEnumFilterOptions } from '@/hooks/useEnumFilterOptions'
import { useFilterKeys } from '@/hooks/useFilterKeys'
import {
  optionLabel,
  type ActiveChip,
  type FilterOption
} from '@/helpers/filters'

// Estado do condomínio: é o `state` que diz se o cadastro está ativo, e não o
// `activated` (que é a ativação nos modulockers). A listagem abre em "Ativos"
// pelo padrão de `FiltersProvider`; "Todos" tira o filtro e traz os inativos
// junto. O valor trafega como número (0 ativo, 1 inativo).
const STATE_KEY = 'state[eq]'
const DEFAULT_STATE = '0'
const STATE_OPTIONS: FilterOption[] = [
  { label: 'Ativos', value: '0' },
  { label: 'Inativos', value: '1' }
]

// Ativação no Modulocker: se a instalação já foi enviada aos modulockers.
const ACTIVATED_KEY = 'activated[eq]'

const UF_KEY = 'uf[eq]'
const CITY_ATTRIBUTE = 'cidade'
const CITY_OPERATOR = 'like'
const CITY_KEY = `${CITY_ATTRIBUTE}[${CITY_OPERATOR}]`
const DELIVERY_PSW_KEY = 'useDeliveryPsw[eq]'

// CNPJ: o cadastro guarda o documento sem máscara, então o valor vai para o
// filtro só com dígitos/letras — a pontuação fica apenas na exibição.
const CNPJ_ATTRIBUTE = 'cnpj'
const CNPJ_OPERATOR = 'like'
const CNPJ_KEY = `${CNPJ_ATTRIBUTE}[${CNPJ_OPERATOR}]`

// Período de cadastro (ver `useDateRangeFilter`).
const DATE_ATTRIBUTE = 'createdAt'

const UF_FALLBACK_OPTIONS: FilterOption[] = [
  'AC',
  'AL',
  'AM',
  'AP',
  'BA',
  'CE',
  'DF',
  'ES',
  'GO',
  'MA',
  'MG',
  'MS',
  'MT',
  'PA',
  'PB',
  'PE',
  'PI',
  'PR',
  'RJ',
  'RN',
  'RO',
  'RR',
  'RS',
  'SC',
  'SE',
  'SP',
  'TO'
].map((uf) => ({ label: uf, value: uf }))

// Chaves gerenciadas pelo painel — o "Limpar" leva todas embora e devolve o
// estado ao padrão da tela (ativos), em vez de deixá-lo sem valor.
const CLEARABLE_KEYS = [
  ACTIVATED_KEY,
  UF_KEY,
  CITY_KEY,
  DELIVERY_PSW_KEY,
  CNPJ_KEY
]

interface CondominiumFiltersProps {
  open: boolean
  /** Total de condomínios do resultado atual (exibido como "N resultados"). */
  resultsCount?: number
}

/**
 * Painel de filtros da listagem de condomínios, exibido inline abaixo da busca
 * — mesma mecânica das encomendas: cada filtro é uma chave `atributo[operador]`
 * nos filtros ativos, que o serviço converte no corpo do
 * POST /condo-management/search.
 */
const CondominiumFilters: FC<CondominiumFiltersProps> = ({
  open,
  resultsCount
}) => {
  const { theme } = useTheme()
  const { activeFilters, setKeys } = useFilterKeys()

  // As UFs vêm dos metadados de filtro quando o backend as enumera; a lista
  // local cobre o intervalo em que o /filters ainda não respondeu.
  const ufOptions = useEnumFilterOptions(
    PageTitles.CONDOMINIUMS,
    'uf',
    UF_FALLBACK_OPTIONS
  )

  const {
    keys: dateKeys,
    startDate,
    endDate,
    apply: applyDateFilter,
    chips: dateChips
  } = useDateRangeFilter(DATE_ATTRIBUTE)

  // A seleção é derivada do activeFilters: fonte única de verdade, já
  // persistida na URL, sobrevive a refresh/deep-link.
  const selectedState = activeFilters?.[STATE_KEY] as string | undefined
  const activatedOnly = !!activeFilters?.[ACTIVATED_KEY]
  const selectedUf = activeFilters?.[UF_KEY] as string | undefined
  const selectedCity = (activeFilters?.[CITY_KEY] as string | undefined) ?? ''
  const selectedCnpj = (activeFilters?.[CNPJ_KEY] as string | undefined) ?? ''
  const deliveryPswOnly = !!activeFilters?.[DELIVERY_PSW_KEY]

  const applyState = (value?: string) =>
    setKeys([STATE_KEY], value ? { [STATE_KEY]: value } : undefined)

  const toggleActivated = () =>
    setKeys(
      [ACTIVATED_KEY],
      activatedOnly ? undefined : { [ACTIVATED_KEY]: 'true' }
    )

  const applyUf = (uf?: string) =>
    setKeys([UF_KEY], uf ? { [UF_KEY]: uf } : undefined)

  const clearCity = () => setKeys([CITY_KEY])

  const clearCnpj = () => setKeys([CNPJ_KEY])

  const toggleDeliveryPsw = () =>
    setKeys(
      [DELIVERY_PSW_KEY],
      deliveryPswOnly ? undefined : { [DELIVERY_PSW_KEY]: 'true' }
    )

  const handleClearAll = () =>
    setKeys([...CLEARABLE_KEYS, STATE_KEY, ...dateKeys.all], {
      [STATE_KEY]: DEFAULT_STATE
    })

  // Chips dos filtros aplicados, na ordem em que aparecem no painel.
  // Computação barata: dispensa memoização.
  const activeChips: ActiveChip[] = [
    ...(selectedState
      ? [
          {
            id: STATE_KEY,
            label: optionLabel(STATE_OPTIONS, selectedState),
            onRemove: () => applyState(undefined)
          }
        ]
      : []),
    ...(activatedOnly
      ? [
          {
            id: ACTIVATED_KEY,
            label: 'Ativados no Modulocker',
            onRemove: toggleActivated
          }
        ]
      : []),
    ...(selectedUf
      ? [
          {
            id: UF_KEY,
            label: `UF: ${selectedUf}`,
            onRemove: () => applyUf(undefined)
          }
        ]
      : []),
    ...(selectedCity
      ? [
          {
            id: CITY_KEY,
            label: `Cidade: ${selectedCity}`,
            onRemove: clearCity
          }
        ]
      : []),
    ...(deliveryPswOnly
      ? [
          {
            id: DELIVERY_PSW_KEY,
            label: 'Com senha de entrega',
            onRemove: toggleDeliveryPsw
          }
        ]
      : []),
    ...dateChips,
    ...(selectedCnpj
      ? [
          {
            id: CNPJ_KEY,
            label: `CNPJ: ${formatCNPJ(selectedCnpj)}`,
            onRemove: clearCnpj
          }
        ]
      : [])
  ]

  return (
    <FilterPanel
      open={open}
      chips={activeChips}
      onClearAll={handleClearAll}
      resultsCount={resultsCount}
      header={
        <div className="flex flex-wrap items-center gap-2">
          <FilterButton
            active={!selectedState}
            onClick={() => applyState(undefined)}
          >
            Todos
          </FilterButton>
          {STATE_OPTIONS.map(({ label, value }) => (
            <FilterButton
              key={value}
              active={selectedState === value}
              onClick={() =>
                applyState(selectedState === value ? undefined : value)
              }
            >
              {label}
            </FilterButton>
          ))}

          <span
            className="mx-1 h-5 w-px"
            style={{ backgroundColor: theme.border.secondary }}
          />

          <FilterButton
            active={activatedOnly}
            startIcon={<IconPower size={14} />}
            onClick={toggleActivated}
          >
            Ativados no Modulocker
          </FilterButton>
          <span
            className="mx-1 h-5 w-px"
            style={{ backgroundColor: theme.border.secondary }}
          />
          <FilterButton
            active={deliveryPswOnly}
            startIcon={<IconKey size={14} />}
            onClick={toggleDeliveryPsw}
          >
            Com senha de entrega
          </FilterButton>
        </div>
      }
    >
      <div className="flex flex-wrap items-end gap-3 p-4">
        <div className="w-full sm:w-40">
          <Select
            label="UF"
            placeholder="Todas"
            value={selectedUf ?? ''}
            onChange={(value) => applyUf(value || undefined)}
            options={[{ value: '', label: 'Todas' }, ...ufOptions]}
            searchable
          />
        </div>

        <div className="flex w-full flex-col sm:w-56">
          <Label label="Cidade" />
          <FilterTextField
            attribute={CITY_ATTRIBUTE}
            operator={CITY_OPERATOR}
            placeholder="Ex.: Campinas"
            className="w-full"
          />
        </div>

        <FilterDateRangeField
          startPlaceholder="Cadastro - início"
          endPlaceholder="Cadastro - fim"
          startDate={startDate}
          endDate={endDate}
          onChange={applyDateFilter}
        />

        <div className="flex w-full flex-col sm:w-56">
          <Label label="CNPJ" />
          <FilterTextField
            attribute={CNPJ_ATTRIBUTE}
            operator={CNPJ_OPERATOR}
            placeholder="Ex.: 12.345.678/0001-95"
            sanitize={unmaskCNPJ}
            mask={formatCNPJ}
            className="w-full"
          />
        </div>
      </div>
    </FilterPanel>
  )
}

export { CondominiumFilters }
