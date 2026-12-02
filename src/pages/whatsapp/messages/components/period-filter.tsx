import { Segmented, type SegOption } from '@/components/common'
import { useListingFilters } from '@/contexts/filters-context'
import type { WppKpiWindow } from '../../types'
import {
  janelaDesde,
  janelaDoFiltro,
  PERIODO_FILTER_KEY,
  WPP_WINDOW_HOURS
} from '../../helpers'

const opcoes = (Object.keys(WPP_WINDOW_HOURS) as WppKpiWindow[]).map(
  (janela) => ({ value: janela, label: janela.toUpperCase() })
) as SegOption<WppKpiWindow>[]

const omit = (obj: Record<string, unknown>, key: string) => {
  const result = { ...obj }
  delete result[key]
  return result
}

/**
 * Seletor de período da listagem, espelhando o do dashboard: quem chega por um
 * indicador já encontra a janela daquele card marcada, e pode trocá-la sem
 * voltar. Clicar na janela ativa desliga o recorte (todo o período).
 */
const PeriodFilter = () => {
  const { activeFilters, setActiveFilters } = useListingFilters()

  const selecionada = janelaDoFiltro(activeFilters[PERIODO_FILTER_KEY])

  const selecionar = (janela: WppKpiWindow) =>
    setActiveFilters((prevFilters: Record<string, unknown>) =>
      janela === selecionada
        ? { ...omit(prevFilters, PERIODO_FILTER_KEY), offset: 0 }
        : {
            ...prevFilters,
            offset: 0,
            [PERIODO_FILTER_KEY]: janelaDesde(janela)
          }
    )

  return (
    <Segmented
      value={selecionada ?? ('' as WppKpiWindow)}
      options={opcoes}
      onChange={selecionar}
    />
  )
}

export { PeriodFilter }
