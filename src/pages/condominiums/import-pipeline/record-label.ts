import { LEGACY_IMPORT_SECTION, type IResultRow } from '../types'
import { SECTION_LABEL } from './helpers'

export interface IRecordLabel {
  title: string
  detail?: string
}

const text = (value: unknown): string => (value ?? '').toString().trim()

const canonical = (value: unknown): string =>
  text(value).replace(/[{}]/g, '').toLowerCase()

/**
 * @param row linha de resultado da seção `Unit`
 * @param kindLabels id do tipo de complemento para o nome dele
 * @returns algo como `Torre: A · Apto: 101`, ou `undefined` se a tupla veio
 * vazia
 */
const tupleOf = (
  row: IResultRow,
  kindLabels: Map<string, string>
): string | undefined => {
  const data = row.targetData ?? {}
  const values = Array.isArray(data.values) ? data.values : []
  const kindIds = Array.isArray(data.kindIds) ? data.kindIds : []

  if (!values.length) return undefined

  return values
    .map((value, position) => {
      const kind =
        kindLabels.get(canonical(kindIds[position])) ?? `Tipo ${position + 1}`

      return `${kind}: ${text(value) || '-'}`
    })
    .join(' · ')
}

/**
 * @param row linha de `/failures` ou `/applied`
 * @param kindLabels id do tipo de complemento para o nome dele
 * @returns título e qualificador do registro na língua de quem opera
 */
export const describeRecord = (
  row: IResultRow,
  kindLabels: Map<string, string>
): IRecordLabel => {
  const data = row.targetData ?? {}

  if (row.section === LEGACY_IMPORT_SECTION.Unit) {
    return {
      title: tupleOf(row, kindLabels) ?? 'Unidade sem endereço',
      detail: 'Unidade'
    }
  }

  if (row.section === LEGACY_IMPORT_SECTION.UnitKindValue) {
    const kind = kindLabels.get(canonical(data.kindId))
    const value = text(data.value) || '-'

    return { title: kind ? `${kind}: ${value}` : value, detail: 'Complemento' }
  }

  if (row.section === LEGACY_IMPORT_SECTION.UnitKind) {
    return {
      title: text(data.value) || row.legacyRef,
      detail: 'Tipo de complemento'
    }
  }

  if (row.section === LEGACY_IMPORT_SECTION.Resident) {
    const name = text(data.name) || text(row.sourceData?.nmUsuario)

    return { title: name || row.legacyRef, detail: 'Morador' }
  }

  if (row.section === LEGACY_IMPORT_SECTION.Modulocker) {
    return { title: text(data.serial) || row.legacyRef, detail: 'Armário' }
  }

  return { title: row.legacyRef, detail: SECTION_LABEL[row.section] }
}

/**
 * @param kinds itens da seção `UnitKind`
 * @returns mapa do id canônico para o nome do tipo — é o que faz a linha de uma
 * unidade dizer `Torre: A` em vez de repetir o UUID do legado
 */
export const kindLabelsOf = (
  kinds: { targetData?: Record<string, unknown> | null; legacyRef: string }[]
): Map<string, string> => {
  const map = new Map<string, string>()

  for (const kind of kinds ?? []) {
    const label = text(kind.targetData?.value)
    if (label) map.set(canonical(kind.legacyRef), label)
  }

  return map
}
