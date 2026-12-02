import type { KeyValue } from '@/types/common'
import { MODULOCKER_STATES } from '../../types'
import type { IGetSet, IModulockerResponse } from '../../types'

/** Rótulo do status do modulocker. */
export const formatModulockerStatus = (state?: string): string => {
  if (state === MODULOCKER_STATES.ACTIVE) return 'Ativo'
  if (state === MODULOCKER_STATES.LOCKED) return 'Bloqueado'
  return 'Inativo'
}

/** Rótulo da conexão. */
export const formatConnection = (online?: boolean): string =>
  online ? 'Conectado' : 'Desconectado'

export const BOX_SIZES = ['P', 'M', 'G', 'GG', 'XG', 'MT'] as const

/** Tamanhos exibidos na configuração do modulocker na listagem. */
export const DISPLAY_BOX_SIZES = ['P', 'M', 'G', 'GG', 'XG'] as const

type WithBoxes = { boxes?: { size: string }[] }

/** Conta os boxes por tamanho dentro de uma lista de módulos. */
export const countBoxesBySize = (
  modules?: WithBoxes[]
): Record<string, number> => {
  const boxes = modules?.flatMap((module) => module.boxes ?? []) ?? []
  return BOX_SIZES.reduce(
    (acc, size) => ({
      ...acc,
      [size]: boxes.filter((box) => box.size === size).length
    }),
    {} as Record<string, number>
  )
}

/** Distribuição de boxes formatada (ex.: "P: 1 | M: 2 | G: 0 | GG: 0 | XG: 0"). */
export const formatBoxDistribution = (modules?: WithBoxes[]): string => {
  const counts = countBoxesBySize(modules)
  return DISPLAY_BOX_SIZES.map((size) => `${size}: ${counts[size] ?? 0}`).join(
    '\u00A0\u00A0\u00A0'
  )
}

export interface SetCounts {
  modulesCount: number
  boxesCount: number
  bySize: Record<string, number>
}

/** Conta módulos, boxes e a distribuição por tamanho de um conjunto. */
export const countSetBoxes = (set: IGetSet): SetCounts => {
  const boxes = set.modules?.flatMap((module) => module.boxes ?? []) ?? []
  return {
    modulesCount: set.modules?.length ?? 0,
    boxesCount: boxes.length,
    bySize: countBoxesBySize(set.modules)
  }
}

/** Lista de parâmetros operacionais (settings) de um modulocker, ordenada por chave. */
export const getModulockerSettings = (
  modulocker?: IModulockerResponse
): KeyValue[] => {
  const settings = modulocker?.setting?.settings
  const list: KeyValue[] = settings?.length
    ? settings.map(({ key, value }) => ({ key, value }))
    : Object.entries(modulocker?.draftSettings?.setting ?? {}).map(
        ([key, value]) => ({ key, value })
      )

  return list.sort((a, b) => a.key.localeCompare(b.key))
}

/** Valores iniciais do formulário de parâmetros operacionais (com campos de nova linha). */
export const getModulockerSettingsInitialValues = (
  modulocker?: IModulockerResponse
): Record<string, unknown> => {
  const values = getModulockerSettings(modulocker).reduce<
    Record<string, unknown>
  >((acc, { key, value }) => ({ ...acc, [key]: value }), {})

  return { ...values, newDSKey: undefined, newDSValue: undefined }
}
