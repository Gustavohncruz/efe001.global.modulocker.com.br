import type { Box } from '../../types'
import type { ISetsResponse } from '../../types/set'
import { boxesSize } from '@/components/common'

export const setResponseToModules = (
  set: ISetsResponse
): { ids: string[]; boxes: Box[][] } => {
  const sorted = [...set.modules].sort((a, b) => a.address - b.address)
  return {
    ids: sorted.map((m) => m.id),
    boxes: sorted.map((m) =>
      boxesSize([...m.boxes].sort((a, b) => a.graphSlot - b.graphSlot))
    )
  }
}

export const getModuleStartKeys = (modules: Box[][]): number[] => {
  const starts: number[] = []
  let offset = 1
  for (const boxes of modules) {
    starts.push(offset)
    offset += boxes.filter(
      (b) => b.value !== 'merged' && b.value !== 'Control'
    ).length
  }
  return starts
}

export const countBoxesBySize = (modules: Box[][], size?: string): number => {
  if (!size) {
    return modules.reduce(
      (total, boxes) =>
        total +
        boxes.filter(
          (b) =>
            b.value !== 'empty' && b.value !== 'merged' && b.value !== 'Control'
        ).length,
      0
    )
  }
  const target = size === 'C' ? 'Control' : size
  return modules.reduce(
    (total, boxes) => total + boxes.filter((b) => b.value === target).length,
    0
  )
}
