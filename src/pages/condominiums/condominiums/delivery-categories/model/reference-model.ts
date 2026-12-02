import type { BoardNode, BoardTree } from '@/pages/condominiums/helpers'
import type { IDeliveryCategoryFormValues, IReferenceField } from '../../../types'


export const DEFAULT_REFERENCE_FIELDS: IReferenceField[] = [
  { label: null, kind: 'ALFANUMERICO', stripLeadingZeros: false, prefix: null }
]

export const normalizeCadastral = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

export type ReferenceResult = { reference: string; error?: undefined } | { reference?: undefined; error: string }

export const normalizeReference = (
  values: string[],
  fields: IReferenceField[],
  labels: string[] = []
): ReferenceResult => {
  if (values.length !== fields.length) {
    return { error: `a referência tem ${fields.length} campo(s) e a unidade tem ${values.length} nível(is) abaixo da navegação` }
  }

  const parts: string[] = []
  for (const [index, field] of fields.entries()) {
    const label = field.label || labels[index] || `campo ${index + 1}`
    let value = normalizeCadastral(values[index] ?? '')
    if (!value) return { error: `${label} vazio` }

    if (field.kind === 'NUMERICO') {
      if (!/^\d+$/.test(value)) return { error: `${label} deve ser numérico` }
      if (field.stripLeadingZeros) value = value.replace(/^0+(?=\d)/, '')
    }
    parts.push(`${field.prefix ?? ''}${value}`)
  }
  return { reference: parts.join('-') }
}

export interface LeafReference {
  leaf: BoardNode
  path: string
  reference?: string
  error?: string
}

const chainOf = (node: BoardNode) => {
  const out: BoardNode[] = []
  for (let current: BoardNode | undefined = node; current?.parent; current = current.parent) out.unshift(current)
  return out
}

export const categoryLeaves = (
  tree: BoardTree,
  nodeIds: string[],
  fields: IReferenceField[],
  levels: string[]
): LeafReference[] => {
  const out: LeafReference[] = []
  const walk = (node: BoardNode) => {
    if (node.children.length) {
      node.children.forEach(walk)
      return
    }
    const chain = chainOf(node)
    if (chain.length !== levels.length) return

    const result = normalizeReference(
      chain.slice(-fields.length).map((step) => step.value),
      fields,
      levels.slice(-fields.length)
    )
    out.push({ leaf: node, path: chain.map((step) => step.value).join(' › '), ...result })
  }
  for (const id of nodeIds) {
    const node = tree.byId.get(id)
    if (node) walk(node)
  }
  return out
}

export const referenceProblems = (leaves: LeafReference[]): string[] => {
  const problems = leaves.filter((leaf) => leaf.error).map((leaf) => `${leaf.path}: ${leaf.error}`)

  const byReference = new Map<string, string[]>()
  for (const leaf of leaves) {
    if (!leaf.reference) continue
    byReference.set(leaf.reference, [...(byReference.get(leaf.reference) ?? []), leaf.path])
  }
  for (const [reference, paths] of byReference) {
    if (paths.length > 1) problems.push(`referência ${reference} repetida em ${paths.join(' e ')}`)
  }
  return problems
}

export const fieldLabel = (fields: IReferenceField[], index: number, levels: string[]) =>
  fields[index].label || levels[levels.length - fields.length + index] || `Campo ${index + 1}`

export const toReferenceFields = (fields: IDeliveryCategoryFormValues['referenceFields']): IReferenceField[] =>
  fields.map((field) => ({ ...field, label: field.label || null, prefix: field.prefix || null }))

/**
 * @param text uma unidade por linha; com mais de um campo, valores separados por `/`
 * @returns cada linha com os valores e a referência normalizada, ou o erro
 */
export const parseUnits = (text: string, fields: IReferenceField[], levels: string[]) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const values = line.split('/').map((value) => value.trim())
      return { line, values, ...normalizeReference(values, fields, fields.map((_, i) => fieldLabel(fields, i, levels))) }
    })
