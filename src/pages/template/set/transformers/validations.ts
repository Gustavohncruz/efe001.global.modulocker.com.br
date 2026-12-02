import type { Box } from '../../types'
import { countBoxesBySize } from './boxes'

export type SetValidation = {
  id: string
  message: string
}

export const getControllerSlotIndex = (total: number): number =>
  total > 0 ? Math.floor((total - 1) / 2) : -1

export const findControllerModuleIndex = (modules: Box[][]): number =>
  modules.findIndex((boxes) => boxes.some((b) => b.value === 'Control'))

export const validateSet = (modules: Box[][]): SetValidation[] => {
  const errors: SetValidation[] = []
  if (!modules.length) return errors

  const controllerCount = countBoxesBySize(modules, 'C')
  const controllerIndex = findControllerModuleIndex(modules)

  if (controllerCount === 0) {
    errors.push({
      id: 'missing-control',
      message: 'O set precisa de um módulo com box controladora (C).',
    })
  } else if (controllerCount > 1) {
    errors.push({
      id: 'multiple-control',
      message: 'O set só pode ter um módulo controlador (C).',
    })
  } else if (controllerIndex !== getControllerSlotIndex(modules.length)) {
    errors.push({
      id: 'misplaced-control',
      message:
        'O módulo controlador deve estar centralizado ou à esquerda do centro.',
    })
  }

  return errors
}
