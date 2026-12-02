import type { ILegacyCondoKind } from '../../../types'
import type { UnitLevelOptions } from '../../../components'

export interface LegacyResidentRowValues {
  name: string
  kindValues: string[]
  isHandicap: boolean
  receiveInCommonBoxes: boolean
}

export const emptyLegacyResidentRow = (): LegacyResidentRowValues => ({
  name: '',
  kindValues: [],
  isHandicap: false,
  receiveInCommonBoxes: false
})

/**
 * @returns um nível por tipo de complemento; o último e os de tipo `freeText`
 * voltam sem opções para virar campo digitado
 */
export const legacyLevelOptions = (
  kinds: ILegacyCondoKind[]
): UnitLevelOptions[] =>
  kinds.map((kind, index) => ({
    kindId: String(kind.id),
    label: kind.name,
    options:
      kind.freeText || index === kinds.length - 1
        ? []
        : kind.values.map((value) => ({ label: value, value }))
  }))
