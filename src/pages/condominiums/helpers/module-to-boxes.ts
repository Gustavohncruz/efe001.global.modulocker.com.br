import { boxesSize } from '@/components/common'
import type { Box } from '@/pages/template/types'
import type { IGetStatusModules } from '@/pages/condominiums/control-panel/types'

const FULL_CELLS = 28
const CONTROL_CELL = 19

/**
 * @param module módulo como vem no status do dispositivo, sem a controladora
 * @returns as células no formato do `BuilderLocker`; em módulo incompleto (menos
 * células que um módulo cheio) a controladora entra na posição fixa 18 da grade
 */
export const moduleToBoxes = (module: IGetStatusModules): Box[] => {
  const sorted = [...(module.boxes ?? [])].sort((a, b) => a.slot - b.slot)

  const cells = boxesSize(sorted as unknown as Parameters<typeof boxesSize>[0])

  if (cells.length < FULL_CELLS) {
    const insertAt = CONTROL_CELL - 1
    while (cells.length < insertAt) cells.push({ key: 0, value: 'empty' })
    cells.splice(
      insertAt,
      0,
      { key: 0, value: 'Control' },
      { key: 0, value: 'merged' },
      { key: 0, value: 'merged' }
    )
  }

  return cells
}
