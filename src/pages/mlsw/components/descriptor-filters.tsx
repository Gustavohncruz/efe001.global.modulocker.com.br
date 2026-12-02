import { useEffect, useMemo, useState, type FC } from 'react'
import {
  FilterButton,
  FilterDateField,
  FilterPanel,
  MultiSelectSheet,
  type MultiSelectOption
} from '@/components/common'
import { Label } from '@/components/form'
import {
  asList,
  asParam,
  clauseAttribute,
  filterKey,
  type ActiveChip
} from '@/helpers/filters'
import { useFilterKeys } from '@/hooks/useFilterKeys'
import { useTheme } from '@/theme'
import type { IMlswSearchDescriptor } from '../types'

const toIsoDay = (date: Date) =>
  [
    date.getFullYear(),
    `${date.getMonth() + 1}`.padStart(2, '0'),
    `${date.getDate()}`.padStart(2, '0')
  ].join('-')

/** O dia escolhido a partir do seu primeiro instante. */
const dayStart = (date: Date) => `${toIsoDay(date)}T00:00:00.000Z`

/** O dia escolhido até o seu último instante — o `lte` inclui o dia inteiro. */
const dayEnd = (date: Date) => `${toIsoDay(date)}T23:59:59.999Z`

/**
 * A data de uma cláusula como o calendário deve mostrá-la.
 *
 * A cláusula viaja em UTC e o operador escolhe em horário local: converter o
 * ISO inteiro faria o dia 17 voltar como 16 para quem está a oeste de
 * Greenwich. Só o dia importa no filtro, então ele vira meia-noite local.
 */
const clauseDate = (value?: string | null): Date | undefined =>
  value ? new Date(`${String(value).slice(0, 10)}T00:00:00`) : undefined

const shortDate = (iso?: string) =>
  iso ? iso.slice(0, 10).split('-').reverse().join('/') : '…'

interface DescriptorFiltersProps {
  open: boolean
  descriptor?: IMlswSearchDescriptor
  /**
   * Opções dos atributos de referência, por atributo. O descritor diz o tipo e
   * os operadores; de qual cadastro sai a opção é conhecimento da tela.
   */
  referenceOptions?: Record<string, MultiSelectOption[]>
  /**
   * Como o atributo enumerado é escolhido: pílula de valor único (poucos
   * estados) ou seleção múltipla em folha (dezenas de tipos de evento).
   */
  enumSelection?: 'single' | 'multiple'
  resultsCount?: number
}

/**
 * O painel de filtros das buscas do MLSW, montado a partir do descritor que o
 * próprio recurso publica em `/…/search/filters`.
 *
 * A tela não escreve a lista de filtros à mão: filtro novo declarado no backend
 * aparece aqui sem tocar no frontend, e atributo que o índice não conhece nunca
 * chega a ser oferecido — nem gravado, porque ele derrubaria a busca com 400.
 */
const DescriptorFilters: FC<DescriptorFiltersProps> = ({
  open,
  descriptor,
  referenceOptions = {},
  enumSelection = 'single',
  resultsCount
}) => {
  const { theme } = useTheme()
  const { activeFilters, setKeys } = useFilterKeys()

  const [sheet, setSheet] = useState<string | null>(null)

  const filters = useMemo(() => descriptor?.filters ?? [], [descriptor])

  const filterable = useMemo(
    () => new Set(filters.map((filter) => filter.attribute)),
    [filters]
  )

  const referenceAttributes = useMemo(
    () => Object.keys(referenceOptions),
    [referenceOptions]
  )

  const clauseOf = (attribute: string, operator: string) =>
    filterable.has(attribute)
      ? activeFilters?.[filterKey(attribute, operator)]
      : undefined

  /** As chaves de cláusula gravadas hoje — o que o "Limpar tudo" remove. */
  const clauseKeys = useMemo(
    () =>
      Object.keys(activeFilters ?? {}).filter((key) => !!clauseAttribute(key)),
    [activeFilters]
  )

  // Vale para a primeira renderização com uma URL salva: sem isto a tela faz a
  // primeira busca já com o atributo inválido.
  useEffect(() => {
    if (!filters.length) return

    const stale = clauseKeys.filter((key) => {
      const attribute = clauseAttribute(key)
      return !!attribute && !filterable.has(attribute)
    })

    if (stale.length) setKeys(stale)
  }, [filters.length])

  const labelOf = (attribute: string, value: string) => {
    const filter = filters.find((item) => item.attribute === attribute)

    return (
      filter?.humanize?.[value] ??
      (referenceOptions[attribute] ?? []).find(
        (option) => option.value === value
      )?.label ??
      value
    )
  }

  const chips = ((): ActiveChip[] => {
    const list: ActiveChip[] = []

    filters.forEach((filter) => {
      const single = clauseOf(filter.attribute, 'eq') as string | undefined

      if (single)
        list.push({
          id: `${filter.attribute}-eq`,
          label: `${filter.label}: ${labelOf(filter.attribute, single)}`,
          onRemove: () => setKeys([filterKey(filter.attribute, 'eq')])
        })

      const many = asList(clauseOf(filter.attribute, 'in'))

      if (many.length)
        list.push({
          id: `${filter.attribute}-in`,
          label: `${filter.label}: ${
            many.length === 1
              ? labelOf(filter.attribute, many[0])
              : `${many.length} selecionados`
          }`,
          onRemove: () => setKeys([filterKey(filter.attribute, 'in')])
        })

      const from = clauseOf(filter.attribute, 'gte') as string | undefined
      const to = clauseOf(filter.attribute, 'lte') as string | undefined

      if (from || to)
        list.push({
          id: `${filter.attribute}-period`,
          label: `${filter.label}: ${shortDate(from)} a ${shortDate(to)}`,
          onRemove: () =>
            setKeys([
              filterKey(filter.attribute, 'gte'),
              filterKey(filter.attribute, 'lte')
            ])
        })
    })

    return list
  })()

  /** Atributo enumerado com seleção múltipla e os de referência abrem folha. */
  const sheetAttributes = useMemo(
    () => [
      ...(enumSelection === 'multiple'
        ? filters
            .filter(
              (filter) =>
                !!filter.enumValues?.length && filter.operators.includes('in')
            )
            .map((filter) => filter.attribute)
        : []),
      ...referenceAttributes.filter((attribute) => filterable.has(attribute))
    ],
    [filters, referenceAttributes, filterable, enumSelection]
  )

  const sheetOptions = (attribute: string): MultiSelectOption[] => {
    if (referenceOptions[attribute]) return referenceOptions[attribute]

    const filter = filters.find((item) => item.attribute === attribute)

    return (filter?.enumValues ?? []).map((value) => ({
      value,
      label: filter?.humanize?.[value] ?? value
    }))
  }

  return (
    <>
      <FilterPanel
        open={open}
        chips={chips}
        resultsCount={resultsCount}
        onClearAll={() => setKeys(clauseKeys)}
      >
        <div className="flex flex-col gap-4 p-4">
          {enumSelection === 'single' &&
            filters
              .filter((filter) => !!filter.enumValues?.length)
              .map((filter) => {
                const selected = clauseOf(filter.attribute, 'eq') as
                  | string
                  | undefined

                return (
                  <div
                    key={filter.attribute}
                    className="flex flex-wrap items-center gap-2"
                  >
                    <span
                      className="text-xs uppercase"
                      style={{ color: theme.text.opacity }}
                    >
                      {filter.label}
                    </span>

                    {filter.enumValues?.map((value) => {
                      const active = selected === value

                      return (
                        <FilterButton
                          key={value}
                          active={active}
                          onClick={() =>
                            setKeys(
                              [filterKey(filter.attribute, 'eq')],
                              active
                                ? undefined
                                : {
                                    [filterKey(filter.attribute, 'eq')]: value
                                  }
                            )
                          }
                        >
                          {filter.humanize?.[value] ?? value}
                        </FilterButton>
                      )
                    })}
                  </div>
                )
              })}

          <div className="flex flex-wrap items-end gap-3">
            {sheetAttributes.map((attribute) => {
              const filter = filters.find(
                (item) => item.attribute === attribute
              )
              const selected = asList(clauseOf(attribute, 'in'))

              return (
                <div key={attribute} className="flex flex-col">
                  <Label label={filter?.label ?? attribute} />

                  <FilterButton
                    active={selected.length > 0}
                    onClick={() => setSheet(attribute)}
                  >
                    {selected.length
                      ? `${selected.length} selecionado(s)`
                      : 'Todos'}
                  </FilterButton>
                </div>
              )
            })}

            {filters
              .filter(
                (filter) =>
                  filter.type === 'date' &&
                  filter.operators.includes('gte') &&
                  filter.operators.includes('lte')
              )
              .map((filter) => {
                const from = clauseDate(
                  clauseOf(filter.attribute, 'gte') as string
                )
                const to = clauseDate(
                  clauseOf(filter.attribute, 'lte') as string
                )

                return (
                  <div key={filter.attribute} className="flex flex-col">
                    <Label label={filter.label} />

                    <div className="flex items-center gap-2">
                      <FilterDateField
                        placeholder="De"
                        value={from}
                        maxDate={to}
                        onChange={(date) =>
                          setKeys(
                            [filterKey(filter.attribute, 'gte')],
                            date
                              ? {
                                  [filterKey(filter.attribute, 'gte')]:
                                    dayStart(date)
                                }
                              : undefined
                          )
                        }
                      />

                      <FilterDateField
                        placeholder="Até"
                        value={to}
                        minDate={from}
                        showIcon={false}
                        onChange={(date) =>
                          setKeys(
                            [filterKey(filter.attribute, 'lte')],
                            date
                              ? {
                                  [filterKey(filter.attribute, 'lte')]:
                                    dayEnd(date)
                                }
                              : undefined
                          )
                        }
                      />
                    </div>
                  </div>
                )
              })}
          </div>
        </div>
      </FilterPanel>

      {sheetAttributes.map((attribute) => (
        <MultiSelectSheet
          key={attribute}
          open={sheet === attribute}
          title={`Selecionar — ${
            filters.find((filter) => filter.attribute === attribute)?.label ??
            attribute
          }`}
          options={sheetOptions(attribute)}
          selected={asList(clauseOf(attribute, 'in'))}
          emptyText="Nada cadastrado"
          onClose={() => setSheet(null)}
          onConfirm={(values) => {
            const param = asParam(values)

            setKeys(
              [filterKey(attribute, 'in')],
              param ? { [filterKey(attribute, 'in')]: param } : undefined
            )
            setSheet(null)
          }}
        />
      ))}
    </>
  )
}

export { DescriptorFilters }
