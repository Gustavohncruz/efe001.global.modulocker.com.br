import { boxesSize } from '@/components/common'
import type { Box as TemplateBox, BoxSize } from '@/pages/template/types'
import type { IMlswTemplate, IMlswTemplateModule } from '../types'

/**
 * O armário do equipamento, desenhado a partir do template.
 *
 * Reusa o `BuilderLocker` do cadastro de templates de propósito: duas grades
 * desenhadas por códigos diferentes divergem no primeiro tamanho de box que
 * alguém acrescentar.
 *
 * A ordem importa — os módulos pelo endereço no barramento e os boxes pelo
 * `graphSlot` —, senão o desenho não corresponde ao armário físico.
 */
export const modulesToBoxes = (template?: IMlswTemplate): TemplateBox[][] =>
  (template?.modules ?? [])
    .slice()
    .sort((a, b) => a.address - b.address)
    .map(({ boxes }) =>
      boxesSize([...(boxes ?? [])].sort((a, b) => a.graphSlot - b.graphSlot))
    )

/** Boxes utilizáveis: o Control é o tablet, e `merged` é continuação de um box. */
const countBoxes = (modules: TemplateBox[][], size?: BoxSize) =>
  modules.flatMap((module) =>
    size
      ? module.filter(({ value }) => value === size)
      : module.filter(({ value }) => value !== 'Control' && value !== 'merged')
  ).length

/** Total de boxes e quantos são térmicos — o resumo que acompanha o desenho. */
const templateSummary = (template?: IMlswTemplate) => {
  const modules = modulesToBoxes(template)

  return {
    modules: modules.length,
    boxes: countBoxes(modules),
    thermal: countBoxes(modules, 'MT')
  }
}

/** Boxes que existem de fato: o Control(C) é o tablet e `merged` é mescla para tamanhos maiores que P */
const isUsableSize = (size: string) =>
  size !== 'C' && size !== 'Control' && size !== 'merged' && size !== 'empty'

/**
 * @param modules módulos do template, na ordem em que vierem
 * @returns pares `[tamanho, quantidade]` ordenados pelo tamanho
 */
const boxesBySize = (modules: IMlswTemplateModule[]) => {
  const counts = new Map<string, number>()

  modules
    .flatMap(({ boxes }) => boxes ?? [])
    .filter(({ size }) => isUsableSize(size))
    .forEach(({ size }) => counts.set(size, (counts.get(size) ?? 0) + 1))

  return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b))
}

export { templateSummary, boxesBySize, isUsableSize }
