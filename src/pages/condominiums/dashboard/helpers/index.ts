import { useSearchParams } from 'react-router-dom'
import type { SelectSheetOption } from '@/components/common'
import type { IBoxSizeCount, ITransactionStats } from '../types'

/**
 * @param period intervalo no formato `<n>h` ou `<n>d`
 * @returns número e unidade por extenso, ex.: `{ amount: '15', unit: 'dias' }`
 */
export const periodParts = (period: string) => ({
  amount: period.slice(0, -1),
  unit: period.endsWith('h') ? 'horas' : 'dias'
})

/**
 * @param period intervalo no formato `<n>h` ou `<n>d`
 * @returns o rótulo por extenso, ex.: `15 dias`
 */
export const periodLabel = (period: string) => {
  const { amount, unit } = periodParts(period)
  return `${amount} ${unit}`
}

const BOX_SIZES: [keyof IBoxSizeCount, string][] = [
  ['p', 'P'],
  ['m', 'M'],
  ['g', 'G'],
  ['gg', 'GG'],
  ['xg', 'XG']
]

export const occupancyToBoxSizes = (
  occupancy?: ITransactionStats['occupancy']
) =>
  BOX_SIZES.map(([key, label]) => ({
    label,
    total: occupancy?.total[key] ?? 0,
    available: occupancy?.available[key] ?? 0
  }))

export const CONDO_SELECTOR_PARAM = 'seletor'

/**
 * @param condoId condomínio da rota; sem ele a tela é a entrada do menu
 * @returns se o seletor de condomínio aparece no topo do dashboard
 */
export const useShowCondoSelector = (condoId?: string) => {
  const [searchParams] = useSearchParams()
  return !condoId || searchParams.has(CONDO_SELECTOR_PARAM)
}

export const condoModulockerOptions = (
  condos: { id: string; name: string; modulockers?: unknown[] }[]
): SelectSheetOption[] =>
  condos.map((condo) => {
    const total = condo.modulockers?.length ?? 0
    return {
      value: condo.id,
      title: condo.name,
      subtitle: `${total} ${total === 1 ? 'modulocker' : 'modulockers'}`
    }
  })
