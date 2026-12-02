import { LEGACY_IMPORT_SECTION, type LegacyImportSection } from '../types'
import { FIELD_LABEL } from './helpers'

export interface IEditableField {
  key: string
  label: string
  value: string
}

export const canonicalKindId = (value: unknown): string =>
  (value ?? '').toString().trim().replace(/[{}]/g, '').toLowerCase()

/**
 * Os campos editáveis de um registro, e como remontar o de-para de volta.
 *
 * O endereço aparece em duas formas conforme a seção, e as duas precisam do
 * mesmo formulário na tela: a unidade guarda `values` casado com `kindIds`, e o
 * morador guarda `unit`, uma lista de `{ uuidTipoComplemento, value }`.
 *
 * @param section seção do registro; decide a forma do `targetData`
 * @param field campo apontado pela pendência, quando ela aponta um
 * @returns os campos e a função que devolve o `targetData` no formato da seção
 */
export const editorFor = (
  section: LegacyImportSection | null,
  targetData: Record<string, unknown>,
  kindLabels: Map<string, string>,
  field?: string | null
): {
  fields: IEditableField[]
  build: (values: Record<string, string>) => Record<string, unknown>
} => {
  if (section === LEGACY_IMPORT_SECTION.Unit) {
    const kindIds = Array.isArray(targetData.kindIds) ? targetData.kindIds : []
    const values = Array.isArray(targetData.values) ? targetData.values : []
    const positions = kindIds.length ? kindIds : [...kindLabels.keys()]

    return {
      fields: positions.map((kindId, index) => ({
        key: String(index),
        label:
          kindLabels.get(canonicalKindId(kindId)) ?? `Complemento ${index + 1}`,
        value: (values[index] ?? '').toString()
      })),
      /**
       * `kindIds` vai junto porque o validador exige as duas listas do mesmo
       * tamanho e o `UnitApplier` as emparelha posição a posição: mandar só os
       * valores deixava o bloqueante aberto por mais que o operador digitasse.
       */
      build: (typed) => ({
        values: positions.map((_, index) =>
          (typed[String(index)] ?? '').trim()
        ),
        kindIds: [...positions]
      })
    }
  }

  /**
   * O morador só abre o endereço quando a pendência é do endereço: nome e
   * telefone também são pendências de morador, e com o formulário de Torre e
   * Apto a linha aparecia "Pronto" sem campo para o que faltava.
   */
  if (
    section === LEGACY_IMPORT_SECTION.Resident &&
    (!field || field === 'unit')
  ) {
    const unit = (
      Array.isArray(targetData.unit) ? targetData.unit : []
    ) as Record<string, unknown>[]
    const positions = unit.length
      ? unit.map((level) => level?.uuidTipoComplemento)
      : [...kindLabels.keys()]

    return {
      fields: positions.map((kindId, index) => ({
        key: String(index),
        label:
          kindLabels.get(canonicalKindId(kindId)) ?? `Complemento ${index + 1}`,
        value: (unit[index]?.value ?? '').toString()
      })),
      build: (typed) => ({
        unit: positions.map((kindId, index) => ({
          ...(unit[index] ?? {}),
          uuidTipoComplemento: kindId,
          value: (typed[String(index)] ?? '').trim()
        }))
      })
    }
  }

  if (field) {
    return {
      fields: [
        {
          key: field,
          label: FIELD_LABEL[field] ?? field,
          value: (targetData[field] ?? '').toString()
        }
      ],
      build: (typed) => ({ [field]: (typed[field] ?? '').trim() })
    }
  }

  return { fields: [], build: () => ({}) }
}
