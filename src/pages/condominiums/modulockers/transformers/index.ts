import type { ICondoModulockerModule, ICondoSet } from '../../types'
import {
  matchesBoxesCount,
  parseBoxesQuery,
  type BoxesQuery
} from '@/helpers/boxes-query'

export type {
  BuilderBox,
  BuilderSourceBox,
  BuilderSourceModule
} from '@/components/common/module-builder/transformers'
export {
  modulesToBuilderData,
  modulesToBuilderSets
} from '@/components/common/module-builder/transformers'

/** Tamanhos de box exibidos na configuração do modulocker na listagem. */
export const DISPLAY_BOX_SIZES = ['P', 'M', 'G', 'GG', 'XG'] as const

type WithBoxes = { boxes?: { size: string }[] }

/** Conta os boxes por tamanho dentro de uma lista de módulos. */
export const countBoxesBySize = (
  modules?: WithBoxes[]
): Record<string, number> => {
  const boxes = modules?.flatMap((module) => module.boxes ?? []) ?? []
  return DISPLAY_BOX_SIZES.reduce(
    (acc, size) => ({
      ...acc,
      [size]: boxes.filter((box) => box.size === size).length
    }),
    {} as Record<string, number>
  )
}

/** Distribuição de boxes formatada (ex.: "P: 1   M: 2   G: 0   GG: 0   XG: 0"). */
export const formatBoxDistribution = (modules?: WithBoxes[]): string => {
  const counts = countBoxesBySize(modules)
  return DISPLAY_BOX_SIZES.map((size) => `${size}: ${counts[size] ?? 0}`).join(
    '   '
  )
}

/** Rótulo da conexão. */
export const formatConnection = (online?: boolean): string =>
  online ? 'Online' : 'Offline'

export interface SetCounts {
  modulesCount: number
  boxesCount: number
  bySize: Record<string, number>
}

/** Conta módulos, boxes e a distribuição por tamanho de um conjunto (template). */
export const countSetBoxes = (set: ICondoSet): SetCounts => {
  const bySize = countBoxesBySize(set.modules)
  return {
    modulesCount: set.modules?.length ?? 0,
    boxesCount: DISPLAY_BOX_SIZES.reduce((acc, size) => acc + bySize[size], 0),
    bySize
  }
}

/** Contagem de boxes de um tamanho específico em todos os módulos. */
export const countBoxSize = (
  modules: ICondoModulockerModule[] | undefined,
  boxSize: string
): number =>
  (modules ?? []).reduce(
    (acc, module) =>
      acc + (module.boxes ?? []).filter((box) => box.size === boxSize).length,
    0
  )

export type { BoxesQuery } from '@/helpers/boxes-query'
export { parseBoxesQuery } from '@/helpers/boxes-query'

/**
 * @param counts contagens do conjunto
 * @param criteria resultado de `parseBoxesQuery`; `undefined` (texto inválido) não casa com nada
 * @returns se as contagens atendem aos critérios
 */
export const matchesBoxesCriteria = (
  counts: SetCounts,
  criteria: BoxesQuery | undefined
): boolean =>
  matchesBoxesCount(
    { total: counts.boxesCount, bySize: counts.bySize },
    criteria
  )

/**
 * @param counts contagens do conjunto
 * @param query texto do filtro de boxes; vazio não filtra, texto inválido não casa com nada
 * @returns se as contagens atendem ao filtro
 */
export const matchesBoxesQuery = (counts: SetCounts, query: string): boolean =>
  matchesBoxesCriteria(counts, parseBoxesQuery(query))
