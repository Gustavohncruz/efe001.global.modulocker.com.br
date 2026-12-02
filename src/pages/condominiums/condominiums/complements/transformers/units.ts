import type {
  ComplementEntry,
  ComplementValues,
  IComplementDetails,
  ICondominiumUnitResponse,
  ICondominiumUnitsPayload,
} from '../../../types'

/**
 * @param value valor cru da unidade — a API às vezes devolve já com o prefixo
 * @returns o valor sem o nome do complemento na frente
 */
export const stripComplementPrefix = (
  value: string,
  complement: string
): string => {
  if (!value || !complement) return value ?? ''
  const prefix = `${complement} `
  return value.startsWith(prefix) ? value.slice(prefix.length) : value
}

const inferIdentifyType = (
  values: string[]
): 'numeric' | 'alphabetic' | 'custom' => {
  if (values.length === 0) return 'numeric'
  if (values.every((v) => /^[A-Z]$/.test(v))) return 'alphabetic'
  if (values.every((v) => /^\d+$/.test(v))) return 'numeric'
  return 'custom'
}

const inferFloorBased = (
  values: string[]
): { perFloor: number; digit: number } | null => {
  if (values.length < 2) return null
  const nums = values.map((v) => Number(v))
  if (nums.some((n) => Number.isNaN(n))) return null

  let perFloor = 1
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] === nums[i - 1] + 1) perFloor++
    else break
  }
  if (perFloor === nums.length) return null

  const digitTimesTen = nums[0] - 1
  if (digitTimesTen <= 0 || digitTimesTen % 10 !== 0) return null
  const digit = digitTimesTen / 10

  for (let i = 0; i < nums.length; i++) {
    const floor = Math.floor(i / perFloor) + 1
    const unitInFloor = (i % perFloor) + 1
    if (nums[i] !== floor * (digit * 10) + unitInFloor) return null
  }

  return { perFloor, digit }
}

/** Calcula o valor de uma unidade conforme a regra de identificação definida. */
export const getUnitValue = (
  index: number,
  detail?: IComplementDetails,
  isLastLevel?: boolean
): string => {
  if (!detail?.identifyType) return `${index + 1}`

  if (detail.identifyType === 'alphabetic') {
    return String.fromCharCode(65 + index)
  }

  if (detail.identifyType === 'custom' && detail.name?.length) {
    return detail.name[index] ?? `${index + 1}`
  }

  if (isLastLevel && detail.initialFormat === 'floor_based') {
    const digit = Number(detail.apartmentsDigit) || 0
    const perFloor = Number(detail.apartmentsPerFloor) || 1
    const floor = Math.floor(index / perFloor) + 1
    const unitInFloor = (index % perFloor) + 1
    const unit = digit > 0 ? floor * (digit * 10) + unitInFloor : index + 1
    return `${unit}`
  }

  return `${index + 1}`
}

export const getUnitLabel = (
  complement: string,
  index: number,
  detail?: IComplementDetails,
  isLastLevel?: boolean
): string => `${complement} ${getUnitValue(index, detail, isLastLevel)}`

const buildLevel = (
  list: ComplementValues[],
  details: IComplementDetails[],
  types: ComplementEntry[],
  depth: number,
  excludedPaths: Set<string>,
  parentPath: number[]
): ICondominiumUnitsPayload[] => {
  const current = list[depth]
  if (!current || current.quantity <= 0) return []

  const isLastLevel = depth + 1 >= list.length
  const detail = details.find((d) => d.complement === current.complement)
  const unitKindId =
    types.find((t) => t.label === current.complement)?.value ??
    current.complement

  const nodes: ICondominiumUnitsPayload[] = []
  for (let index = 0; index < current.quantity; index++) {
    const path = [...parentPath, index]
    if (excludedPaths.has(path.join('-'))) continue

    const node: ICondominiumUnitsPayload = {
      unitKindId,
      value: getUnitValue(index, detail, isLastLevel),
    }
    if (!isLastLevel) {
      const items = buildLevel(
        list,
        details,
        types,
        depth + 1,
        excludedPaths,
        path
      )
      if (items.length > 0) node.items = items
    }
    nodes.push(node)
  }
  return nodes
}

/** Constrói a árvore de unidades a partir das quantidades e regras definidas. */
export const buildUnitsPayload = (
  list: ComplementValues[],
  details: IComplementDetails[],
  types: ComplementEntry[],
  excludedPaths: Set<string> = new Set()
): ICondominiumUnitsPayload[] =>
  buildLevel(list, details, types, 0, excludedPaths, [])

/** Reaplica exclusões/edições sobre a árvore já existente vinda da API. */
export const filterTreeByExcludedIds = (
  tree: ICondominiumUnitResponse[] | undefined,
  excludedIds: Set<string>,
  editedValues?: Map<string, string>
): ICondominiumUnitsPayload[] => {
  if (!tree) return []
  return tree
    .filter((node) => !node.id || !excludedIds.has(node.id))
    .map((node) => {
      const editedValue =
        node.id && editedValues ? editedValues.get(node.id) : undefined
      const filtered: ICondominiumUnitsPayload = {
        id: node.id,
        unitKindId: node.unitKindId,
        value: editedValue ?? node.value,
      }
      if (node.items?.length) {
        const items = filterTreeByExcludedIds(
          node.items,
          excludedIds,
          editedValues
        )
        if (items.length > 0) filtered.items = items
      }
      return filtered
    })
}

/** Infere as regras de cada complemento a partir da árvore retornada pela API. */
export const parseDetailsFromResponse = (
  response: ICondominiumUnitResponse[] | undefined,
  types: ComplementEntry[]
): IComplementDetails[] => {
  if (!response?.length) return []

  const details: IComplementDetails[] = []
  let current: ICondominiumUnitsPayload[] | undefined = response

  while (current && current.length > 0) {
    const first: ICondominiumUnitsPayload = current[0]
    const type = types.find((t) => t.value === first.unitKindId)
    const complement = type?.label ?? first.unitKindId
    const values = current.map((item) =>
      stripComplementPrefix(item.value, complement)
    )
    const isLastLevel = !first.items?.length
    const identifyType = inferIdentifyType(values)

    const detail: IComplementDetails = {
      complement,
      quantity: current.length,
      identifyType,
    }

    if (identifyType === 'custom') {
      detail.name = values
    }

    if (isLastLevel && identifyType === 'numeric') {
      const floor = inferFloorBased(values)
      if (floor) {
        detail.initialFormat = 'floor_based'
        detail.apartmentsPerFloor = String(floor.perFloor)
        detail.apartmentsDigit = String(floor.digit)
      } else {
        detail.initialFormat = 'sequential'
      }
    }

    details.push(detail)
    current = first.items
  }

  return details
}

/** Extrai as quantidades por nível a partir da árvore retornada pela API. */
export const parseUnitsResponse = (
  response: ICondominiumUnitResponse[] | undefined,
  types: ComplementEntry[]
): ComplementValues[] => {
  // Parte sempre da lista completa de tipos (todos com quantidade 0) para que
  // todos os complementos apareçam — inclusive o último, que pode ter sido
  // salvo sem items e, portanto, não existir na árvore persistida.
  const list: ComplementValues[] = types.map((t) => ({
    complement: t.label,
    quantity: 0,
  }))

  if (!response?.length) return list

  // Preenche as quantidades por nível conforme a profundidade da árvore.
  let current: ICondominiumUnitsPayload[] | undefined = response
  let depth = 0

  while (current && current.length > 0 && depth < list.length) {
    list[depth] = { ...list[depth], quantity: current.length }
    current = current[0].items
    depth++
  }

  return list
}

const normalizedUnitValue = (
  node: ICondominiumUnitsPayload,
  types: ComplementEntry[]
): string => {
  const label = types.find((t) => t.value === node.unitKindId)?.label ?? ''
  return stripComplementPrefix(node.value, label).trim()
}

const areNodesUnchanged = (
  payload: ICondominiumUnitsPayload[],
  current: ICondominiumUnitsPayload[],
  types: ComplementEntry[]
): boolean => {
  if (payload.length !== current.length) return false
  return payload.every((node, index) => {
    const other = current[index]
    if (node.unitKindId !== other.unitKindId) return false
    if (
      normalizedUnitValue(node, types) !== normalizedUnitValue(other, types)
    ) {
      return false
    }
    return areNodesUnchanged(node.items ?? [], other.items ?? [], types)
  })
}

/**
 * @param payload árvore que seria enviada ao backend
 * @param current árvore já cadastrada, como veio da API
 * @param types tipos de complemento, usados para tirar o prefixo do valor
 * @returns true quando nada mudou e o POST pode ser dispensado
 */
export const areUnitsUnchanged = (
  payload: ICondominiumUnitsPayload[],
  current: ICondominiumUnitResponse[] | undefined,
  types: ComplementEntry[]
): boolean => areNodesUnchanged(payload, current ?? [], types)
