import type {
  ICondominiumKindUnit,
  ICondominiumUnitResponse
} from '../../types'
import type { UnitLevelOptions } from '../../components'

/**
 * @param values valores já escolhidos nos níveis anteriores, na ordem das colunas
 * @returns as opções válidas de cada nível dado o caminho escolhido; o último
 * nível volta sem opções e `numeric`, para virar campo digitado só com números
 */
export const levelOptions = (
  unitKinds: ICondominiumKindUnit[],
  unitValues: ICondominiumUnitResponse[],
  values: string[]
): UnitLevelOptions[] => {
  let nodes: ICondominiumUnitResponse[] | undefined = unitValues

  return unitKinds.map((kind, index) => {
    if (index === unitKinds.length - 1) {
      return { kindId: kind.id, label: kind.value, options: [], numeric: true }
    }

    const current = nodes ?? []
    const options = current.map((node) => ({
      label: node.value,
      value: node.value
    }))

    const selected = values[index]
    nodes = selected
      ? current.find((node) => node.value === selected)?.items
      : undefined

    return { kindId: kind.id, label: kind.value, options }
  })
}

/**
 * @returns true quando todo nível tem valor — nível com opções exige uma delas,
 * nível de texto livre exige texto
 */
export const isUnitComplete = (
  levels: UnitLevelOptions[],
  values: string[]
): boolean =>
  levels.length > 0 &&
  levels.every((_, index) => Boolean(values[index]?.trim()))

export interface ResidentRowValues {
  name: string
  kindValues: string[]
  isHandi: boolean
  receiveOnlyOnAccessible: boolean
  receiveIfood: boolean
}

export const emptyResidentRow = (): ResidentRowValues => ({
  name: '',
  kindValues: [],
  isHandi: false,
  receiveOnlyOnAccessible: false,
  receiveIfood: true
})
