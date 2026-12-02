import type { Box, BoxList, IBoxResponse, IModulesResponse, ModuleInitialValues } from '@/pages/template/types'

const sizeConverter: Record<string, string> = {
  P: 'P',
  M: 'M',
  G: 'G',
  Control: 'C',
  GG: 'GG',
  XG: 'XG',
}

export const boxSizes: Record<string, number> = {
  P: 0,
  M: 1,
  G: 2,
  GG: 3,
  XG: 6,
  Control: 2,
  null: 0,
}

const sizeToBoxes: Record<string, number> = {
  P: 0,
  M: 1,
  G: 2,
  GG: 3,
  XG: 6,
  C: 2,
}

const boxSlotCounts: Record<string, number> = {
  M: 2,
  G: 3,
  GG: 4,
  XG: 7,
  Control: 3,
}

export const getInitialValues = (): ModuleInitialValues => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const obj: any = { description: '' }
  for (let i = 1; i <= 28; i++) obj[i] = 'empty'
  return obj as ModuleInitialValues
}

export const formValuesToBoxes = (values: ModuleInitialValues): Box[] =>
  Object.entries(values)
    .filter(([key]) => !key.startsWith('description'))
    .map(([key, value]) => ({ key: Number(key), value: value as string }))

export const buildApiPayload = (
  values: ModuleInitialValues,
): { filteredBoxes: BoxList[]; isHmi: boolean } => {
  const boxes = formValuesToBoxes(values)

  const filteredBoxes: BoxList[] = boxes
    .filter(({ value }) => value !== 'merged' && value !== 'Control')
    .map(({ key, value }, index) => ({
      tag: index + 1,
      size: sizeConverter[value] ?? value,
      isThermal: false,
      isHandi: false,
      isRegularReservable: false,
      slot: index,
      graphSlot: Number(key) - 1,
      isTamper: false,
      isReserved: false,
    }))

  const controlEntry = boxes.find(({ value }) => value === 'Control')
  const controlIndex = boxes
    .filter(({ value }) => value !== 'merged')
    .findIndex(({ value }) => value === 'Control')
  const isHmi = !!controlEntry

  if (isHmi && controlEntry) {
    filteredBoxes.splice(controlIndex, 0, {
      tag: 255,
      size: 'C',
      isThermal: false,
      isHandi: false,
      isRegularReservable: false,
      slot: 31,
      graphSlot: Number(controlEntry.key) - 1,
      isTamper: false,
      isReserved: false,
    })
  }

  return { filteredBoxes, isHmi }
}

export const boxesSize = (boxes: BoxList[]): Box[] => {
  let box = 1
  const boxToLocker: Box[] = []

  for (let i = 0; i <= boxes.length; i++) {
    const current = boxes[i - 1]
    const size = current?.size

    if (current) {
      boxToLocker.push({
        key: box,
        value: size === 'C' ? 'Control' : size,
      })
      box++
      if (size !== 'P') {
        const extra = sizeToBoxes[size] ?? 0
        const limitToMerge = i + extra
        for (let j = i + 1; j <= limitToMerge; j++) {
          boxToLocker.push({ key: box, value: 'merged' })
          box++
        }
      }
    }
  }
  return boxToLocker
}

export const computeBoxAssignment = (
  box: number,
  size: string,
): Array<[string, string]> => {
  const updates: Array<[string, string]> = []
  const n = boxSlotCounts[size]

  if (n !== undefined) {
    for (let i = 0; i < n; i++) {
      if (box + (boxSizes[size] ?? 0) <= 28) {
        updates.push([String(box + i), 'merged'])
      }
    }
  }

  updates.push([String(box), size])
  return updates
}

export const computeUndoUpdates = (boxes: Box[]): Array<[string, string]> => {
  const reversed = [...boxes].reverse()
  const lastBox = reversed.find(
    (b) => b.value !== 'empty' && b.value !== 'merged',
  )

  if (!lastBox) return []

  const limit = lastBox.key + (boxSizes[lastBox.value] ?? 0)
  const updates: Array<[string, string]> = []
  for (let i = lastBox.key; i <= limit; i++) {
    updates.push([String(i), 'empty'])
  }
  return updates
}

// Habilitação por tamanho. `true` = tamanho desabilitado.
//
// O grid é `grid-flow-col`: 2 colunas de 14 linhas — slots 1-14 na coluna da esquerda,
// 15-28 na da direita — e o preenchimento é sequencial. Com `N` boxes livres, o slot
// atual é `29 - N` e o que resta na coluna atual é `N > 14 ? N - 14 : N` — a mesma conta
// para as duas colunas, por isso as faixas do legado sempre apareciam em par.
//
// Um tamanho é bloqueado quando não cabe no que resta da coluna (box não atravessa a
// fronteira entre colunas) ou quando deixaria exatamente 1 linha órfã no pé dela. Sobrar
// 2 linhas é fim de coluna válido — um M fecha. Como nada deixa 1 linha, sobrar só a
// última é estado inalcançável; e o P não entra nela nem na penúltima.
//
// O XG é a exceção: só entra ocupando exatamente meia coluna, como no legado.
//
// As faixas do legado (`template-models/lockers/add/index.tsx`) diziam quase isto, mas
// com metade comentada — o que soltava o P no pé das colunas — e com bloqueios extras
// que só deixavam GG onde cabiam dois M.

export const getAvailableBoxesRules = (
  availableCount: number,
  isPrincipal: boolean,
) => {
  const N = availableCount
  const restInColumn = N > 14 ? N - 14 : N

  const wontFit = (slots: number) =>
    slots > restInColumn || restInColumn - slots === 1

  // Só se chega aqui editando um módulo antigo, montado antes destas regras: a última
  // linha sozinha não recebe P, então o caminho é desfazer.
  const onlyLastRowLeft = restInColumn === 1

  // No módulo principal as três linhas do meio da coluna 2 ficam reservadas para a
  // controladora: com 10 a 8 livres nenhum box é oferecido, forçando o C.
  const reservedForControl = (upTo: number) =>
    isPrincipal && N > 7 && N <= upTo

  return {
    toBoxP: onlyLastRowLeft || wontFit(1) || reservedForControl(10),
    toBoxM: wontFit(2) || reservedForControl(11),
    toBoxG: wontFit(3) || reservedForControl(12),
    toBoxGG: wontFit(4) || reservedForControl(13),
    toBoxXG: restInColumn !== 7,
    // A controladora só existe no módulo principal, e só depois que a reserva começa.
    toBoxControl: isPrincipal ? N > 10 || wontFit(3) : true,
  }
}

export const isSizeDisabled = (
  size: string,
  rules: ReturnType<typeof getAvailableBoxesRules>,
): boolean => {
  const map: Record<string, boolean> = {
    P: rules.toBoxP,
    M: rules.toBoxM,
    G: rules.toBoxG,
    GG: rules.toBoxGG,
    XG: rules.toBoxXG,
    Control: rules.toBoxControl,
  }
  return map[size] ?? false
}

export const getModuleFormInitialValues = (module?: IModulesResponse): ModuleInitialValues => {
  const values = getInitialValues()
  if (!module) return values
  values.description = module.description
  const lockerBoxes = boxesSize([...module.boxes].sort((a, b) => a.graphSlot - b.graphSlot))
  lockerBoxes.forEach(({ key, value }) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ;(values as any)[key] = value
  })
  return values
}

export interface BoxComposition {
  total: number
  P: number
  M: number
  G: number
  GG: number
  XG: number
  hasControl: boolean
}

const boxWord = (count: number) => `BOX${count > 1 ? 'ES' : ''}`

// A descrição de módulo e de set é gerada, nunca digitada: é o texto que vai para o
// contrato e para a impressão do set, então as duas telas enumeram os boxes por aqui
// para não divergirem no formato.
export const describeBoxComposition = ({
  total,
  P,
  M,
  G,
  GG,
  XG,
  hasControl,
}: BoxComposition): string => {
  const sizes = (
    [
      ['P', P],
      ['M', M],
      ['G', G],
      ['GG', GG],
      ['XG', XG],
    ] as const
  )
    .filter(([, count]) => count > 0)
    .map(([label, count]) => `${count} ${boxWord(count)} ${label}`)

  const parts = [`TOTAL DE ${total} ${boxWord(total)}`]
  if (sizes.length) parts.push(`SENDO ${sizes.join('; ')}`)
  if (hasControl) parts.push('UNIDADE CPU COM TELA TOUCHSCREEN')

  return `${parts.join('; ')}.`
}

export const getModuleDescription = (boxes: Box[]): string => {
  const countBySize = (size: string) =>
    boxes.filter(({ value }) => value === size).length

  return `MÓDULO CONTENDO ${describeBoxComposition({
    total: boxes.filter(
      ({ value }) =>
        value !== 'empty' && value !== 'merged' && value !== 'Control',
    ).length,
    P: countBySize('P'),
    M: countBySize('M'),
    G: countBySize('G'),
    GG: countBySize('GG'),
    XG: countBySize('XG'),
    hasControl: boxes.some(({ value }) => value === 'Control'),
  })}`
}

export const computeLockerComplete = (availableBoxesLength: number, description: string): boolean => {
  const hasEmpty = availableBoxesLength > 0
  const hasDescription = description.split(' ').length > 3 || description.length > 15
  return !(hasEmpty === false && hasDescription)
}

export const getSortedModuleBoxes = (boxes: IBoxResponse[]): Box[] =>
  boxesSize([...boxes].sort((a, b) => a.graphSlot - b.graphSlot))

/** Formato de box consumido pelo `BuilderLocker`. */
export type BuilderBox = { key: number; value: string }

export interface BuilderSourceBox {
  size: string
  slot: number
  tag?: number
  isThermal?: boolean
}

export interface BuilderSourceModule {
  boxes?: BuilderSourceBox[]
}

const SIZE_TO_SLOTS: Record<string, number> = {
  P: 1,
  M: 2,
  MT: 2,
  G: 3,
  GG: 4,
  XG: 7,
  C: 3,
}

const CONTROL_START = 18

const controlSlots: BuilderBox[] = [
  { key: 255, value: 'Control' },
  { key: 0, value: 'merged' },
  { key: 0, value: 'merged' },
]

const insertControl = (slots: BuilderBox[]): BuilderBox[] => [
  ...slots.slice(0, CONTROL_START),
  ...controlSlots,
  ...slots.slice(CONTROL_START),
]

const buildModule = (
  module: BuilderSourceModule,
  startKey: number,
): { slots: BuilderBox[]; nextKey: number } => {
  const slots: BuilderBox[] = []
  let hasControl = false
  let key = startKey

  const sortedBoxes = [...(module.boxes ?? [])].sort((a, b) => a.slot - b.slot)

  for (const box of sortedBoxes) {
    const size = String(box.size)

    if (box.tag === 65535 || size === 'C') {
      hasControl = true
      continue
    }

    const sizeStr = box.isThermal ? 'MT' : size
    const totalSlots = SIZE_TO_SLOTS[sizeStr] ?? 1

    slots.push({ key: key++, value: sizeStr })

    for (let i = 1; i < totalSlots; i++) {
      slots.push({ key: 0, value: 'merged' })
    }
  }

  return { slots: hasControl ? insertControl(slots) : slots, nextKey: key }
}

/** Converte os módulos do modulocker no formato consumido por `BuilderLocker`. */
export const modulesToBuilderData = (
  modules: BuilderSourceModule[] | undefined,
): BuilderBox[][] => {
  const result: BuilderBox[][] = []
  let currentKey = 1

  for (const module of modules ?? []) {
    const { slots, nextKey } = buildModule(module, currentKey)
    result.push(slots)
    currentKey = nextKey
  }

  return result
}

const countRealBoxes = (slots: BuilderBox[]): number =>
  slots.filter(({ value }) => value !== 'merged' && value !== 'Control').length

/**
 * @param modules módulos do modulocker, na ordem em que são exibidos
 * @returns módulos no formato do `BuilderLocker` com o `startKey` acumulado, para
 * que a numeração dos boxes seja sequencial entre os módulos
 */
export const modulesToBuilderSets = (
  modules: BuilderSourceModule[] | undefined,
): { data: BuilderBox[]; startKey: number }[] => {
  let startKey = 1

  return modulesToBuilderData(modules).map((data) => {
    const set = { data, startKey }
    startKey += countRealBoxes(data)
    return set
  })
}
