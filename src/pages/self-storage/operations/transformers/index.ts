import type {
  BillingTax,
  DataBillingPeriods,
  DataDaysSettings,
  IOperationFormValues,
  Operation,
  OperationSettingResponse,
  PeriodItem,
} from '../types'
import { BOX_FROM_STRING, BOX_LABEL, OPERATION_MODE_LABELS } from '../types'

/* -------------------------------------------------------------------------- */
/*  Valores monetários                                                        */
/* -------------------------------------------------------------------------- */

/**
 * Formata um valor em CENTAVOS para o padrão BRL. Ex.: 105 -> "R$ 1,05".
 * Os preços trafegam em centavos (igual à API), então a exibição divide por 100.
 */
export const formatCurrency = (cents?: number | null): string => {
  if (cents == null || Number.isNaN(Number(cents))) return 'R$ 0,00'
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number(cents) / 100)
}

/** Converte centavos no valor decimal em reais para edição. Ex.: 105 -> "1.05". */
export const centsToDecimalString = (cents?: number | null): string =>
  (Math.round(Number(cents) || 0) / 100).toFixed(2)

/** Valor para exibição em input de moeda (vírgula). Ex.: 105 -> "1,05". */
export const centsToInputValue = (cents?: number | null): string =>
  centsToDecimalString(cents).replace('.', ',')

/** Extrai apenas os dígitos do texto digitado, interpretando-os como centavos. */
export const digitsToCents = (value: string): number =>
  Number(value.replace(/\D/g, '') || '0')

/** Converte um valor em reais (string "1.05"/"1,05" ou número) para centavos. */
export const decimalToCents = (value: string | number): number => {
  const reais =
    typeof value === 'number' ? value : Number(String(value).replace(',', '.'))
  return Math.round((Number.isNaN(reais) ? 0 : reais) * 100)
}

/** Normaliza o texto digitado para o formato "inteiro.decimal". Ex.: "105" -> "1.05". */
export const formatPriceInput = (value: string): string => {
  const digits = value.replace(/\D/g, '').padStart(3, '0')
  return `${Number(digits.slice(0, -2))}.${digits.slice(-2)}`
}

/* -------------------------------------------------------------------------- */
/*  Tamanho de box                                                            */
/* -------------------------------------------------------------------------- */

/** Converte o box (número ou sigla "P"/"M"/...) para o índice numérico. */
export const normalizeBox = (box: number | string): number => {
  if (typeof box === 'number') return box
  return BOX_FROM_STRING[box as string] ?? -1
}

/* -------------------------------------------------------------------------- */
/*  Rótulos / textos                                                          */
/* -------------------------------------------------------------------------- */

/** Rótulo da modalidade da operação a partir do valor cru. */
export const getOperationModeLabel = (mode?: number | string): string =>
  OPERATION_MODE_LABELS[String(mode)] ?? String(mode)

/** Texto pluralizado de quantidade de períodos. Ex.: 2 -> "2 períodos". */
export const formatPeriodCount = (count: number): string =>
  `${count} período${count > 1 ? 's' : ''}`

/** "tempo + unidade" pluralizado. Ex.: (2, "Hora") -> "2 Horas". */
export const formatPeriodTime = (time?: number, unit?: string): string => {
  if (!time || !unit) return '-'
  return `${time} ${unit}${time > 1 ? 's' : ''}`
}

/** Rótulo do período de uma linha de cobrança (trata "Preço único"). */
export const formatBillingPeriodLabel = (
  item: BillingTax | DataBillingPeriods
): string => {
  if (item.justForPeriod || item.periodUnit === 'Preço único') {
    return 'Preço único'
  }
  return formatPeriodTime(item.periodTime, item.periodUnit)
}

/** Rótulo da unidade de período pelo id, com fallbacks. */
export const getPeriodUnitLabel = (
  periodUnits: PeriodItem[],
  id?: string,
  fallback?: string
): string => periodUnits.find((p) => p.id === id)?.unit ?? fallback ?? '-'

/* -------------------------------------------------------------------------- */
/*  Agrupamentos / agregações                                                 */
/* -------------------------------------------------------------------------- */

const BOX_SIZES = [0, 1, 2, 3, 4]
const BOX_SORT_ORDER = ['P', 'M', 'G', 'GG', 'XG']

export interface BoxGroup<T> {
  boxNum: number
  label: string
  items: T[]
}

/** Agrupa itens por tamanho de box (0..4), preservando os 5 grupos. */
export const groupByBoxSize = <T extends { box: number | string }>(
  data: T[]
): BoxGroup<T>[] =>
  BOX_SIZES.map((boxNum) => ({
    boxNum,
    label: BOX_LABEL[boxNum],
    items: data.filter((item) => normalizeBox(item.box) === boxNum),
  }))

/** Soma os preços de uma lista de itens de cobrança. */
export const sumPrices = (items: { price?: number }[]): number =>
  items.reduce((sum, item) => sum + (item.price ?? 0), 0)

/** Resumo textual de um box: "N períodos · R$ X,XX". */
export const formatBoxTotal = (items: { price?: number }[]): string => {
  if (!items.length) return ''
  return `${formatPeriodCount(items.length)} · ${formatCurrency(sumPrices(items))}`
}

/** Números dos boxes que possuem ao menos uma linha (na ordem dos grupos). */
export const getActiveBoxNumbers = <T>(boxes: BoxGroup<T>[]): number[] =>
  boxes.filter((b) => b.items.length).map((b) => b.boxNum)

/** Primeiro box presente em `next` que não existia em `prev` (box recém-incluído). */
export const findAddedBox = (
  prev: number[],
  next: number[]
): number | undefined => next.find((n) => !prev.includes(n))

/** Tarifa adicional correspondente a um box. */
export const findExtraTaxByBox = (
  extraTax: BillingTax[],
  box: number
): BillingTax | undefined =>
  extraTax.find((t) => normalizeBox(t.box) === box)

export interface BillingByBox {
  box: DataBillingPeriods['box']
  periods: BillingTax[]
  extra?: BillingTax
}

/** Agrupa os períodos de cobrança por box (ordenado) e anexa a tarifa adicional. */
export const groupBillingByBox = (
  data: OperationSettingResponse
): BillingByBox[] => {
  if (!data.billingPeriods?.length) return []

  const uniqueBoxes = [...new Set(data.billingPeriods.map((p) => p.box))]

  return uniqueBoxes
    .sort(
      (a, b) =>
        BOX_SORT_ORDER.indexOf(String(a)) - BOX_SORT_ORDER.indexOf(String(b))
    )
    .map((box) => ({
      box,
      periods: data.billingPeriods?.filter((p) => p.box === box) ?? [],
      extra: data.extraBilling?.find(
        (e) => normalizeBox(e.box) === normalizeBox(box)
      ),
    }))
}

/* -------------------------------------------------------------------------- */
/*  Datas / horários (período de operação)                                    */
/* -------------------------------------------------------------------------- */

/** Formata um ISO para data local pt-BR. */
export const formatDateDisplay = (iso: string): string => {
  const d = new Date(iso)
  return isNaN(d.getTime()) ? iso : d.toLocaleDateString('pt-BR')
}

/** Formata um ISO para "HH:mm". */
export const formatTimeDisplay = (iso: string): string => {
  const d = new Date(iso)
  if (isNaN(d.getTime())) return '--:--'
  return `${String(d.getHours()).padStart(2, '0')}:${String(
    d.getMinutes()
  ).padStart(2, '0')}`
}

/** Data + hora local de um ISO. Ex.: "03/08/2025 07:00". */
export const formatDateTimeDisplay = (iso: string): string =>
  `${formatDateDisplay(iso)} ${formatTimeDisplay(iso)}`

/**
 * Faixa de um período de operação para exibição. Em "todos os dias" a data não
 * significa nada (o form grava a data de hoje só para completar o ISO), então
 * só as horas aparecem.
 */
export const formatScheduleRange = (setting: DataDaysSettings): string =>
  setting.allDays
    ? `${formatTimeDisplay(setting.start)} — ${formatTimeDisplay(setting.end)}`
    : `${formatDateTimeDisplay(setting.start)} — ${formatDateTimeDisplay(setting.end)}`

/** Monta um ISO a partir de data + hora + minuto. */
export const buildISODateTime = (
  date: string,
  hour: string,
  minute: string
): string => {
  const d = new Date(date)
  d.setHours(Number(hour), Number(minute), 0, 0)
  return d.toISOString()
}

/* -------------------------------------------------------------------------- */
/*  Conversão response <-> formulário / payload                               */
/* -------------------------------------------------------------------------- */

/** Quebra a string "id_nome" do campo de proprietário em { ownerId, ownerName }. */
export const parseOwner = (
  owner?: string
): { ownerId: string; ownerName: string } => {
  if (!owner) return { ownerId: '', ownerName: '' }
  const idx = owner.indexOf('_')
  if (idx === -1) return { ownerId: owner, ownerName: '' }
  return { ownerId: owner.slice(0, idx), ownerName: owner.slice(idx + 1) }
}

/** Converte o modo da operação vindo da API para o valor do formulário ("0"/"1"). */
export const gvModeToFormValue = (mode: string | number): string => {
  if (mode === 'Binary' || mode === 0) return '0'
  if (mode === 'MultipleDoorOpenings' || mode === 1) return '1'
  return String(mode)
}

/** Monta os valores iniciais do formulário de operação a partir da resposta da API. */
export const toOperationFormValues = (
  responseData?: OperationSettingResponse
): IOperationFormValues => ({
  name: responseData?.name ?? '',
  owner: responseData?.ownerId
    ? `${responseData.ownerId}_${responseData.ownerName}`
    : '',
  operationMode: gvModeToFormValue(responseData?.gvOperationMode ?? ''),
  showMultipleAskToFinish: responseData?.showMultipleAskToFinish ?? false,
  hasPayment: responseData?.hasPayment ?? true,
  pixEnabled: responseData?.pixEnabled ?? true,
  creditCardEnabled: responseData?.creditCardEnabled ?? true,
  debitCardEnabled: responseData?.debitCardEnabled ?? true,
  hasLimitTime: responseData?.hasLimitTime ?? false,
})

/** Monta o payload base da operação a partir dos valores do formulário. */
export const toOperationBasePayload = (
  values: IOperationFormValues,
  daysSettings: DataDaysSettings[],
  id?: string
): Operation => {
  const { name, owner, operationMode, ...flags } = values
  const { ownerId, ownerName } = parseOwner(owner)
  return {
    ...(id ? { id } : {}),
    name,
    ownerId,
    ownerName,
    gvOperationMode: Number(operationMode),
    ...flags,
    daysSettings,
  }
}

/** Indica se a operação usa "Preço único" (sem etapa de tarifa adicional). */
export const hasSinglePriceBilling = (
  responseData?: OperationSettingResponse
): boolean =>
  responseData?.billingPeriods?.some(
    ({ periodUnit }) => periodUnit === 'Preço único'
  ) ?? false

/** Normaliza o box (sigla -> índice numérico) de cada período de cobrança. */
export const normalizeBillingBoxes = (
  billingPeriods?: DataBillingPeriods[]
): DataBillingPeriods[] =>
  billingPeriods?.map((item) => ({ ...item, box: normalizeBox(item.box) })) ?? []

/**
 * Gera uma linha de tarifa adicional por tamanho de box presente nos períodos,
 * reaproveitando os valores já existentes em `extraBilling` quando houver.
 */
export const buildExtraTaxRows = (
  billingPeriods: { box: number | string }[],
  extraBilling: BillingTax[] = []
): BillingTax[] => {
  const uniqueBoxes = Array.from(
    new Set(billingPeriods.map((item) => normalizeBox(item.box)))
  )
  return uniqueBoxes.map((boxNum) => {
    const extra = extraBilling.find((e) => normalizeBox(e.box) === boxNum)
    return {
      box: boxNum,
      periodTime: extra?.periodTime ?? 0,
      periodUnit: extra?.periodUnit ?? '',
      periodUnitId: extra?.periodUnitId ?? '',
      price: extra?.price ?? 0,
    }
  })
}

/** Linhas de tarifa adicional iniciais a partir da resposta da API. */
export const buildExtraTaxFromResponse = (
  responseData?: OperationSettingResponse
): BillingTax[] => {
  if (!responseData?.billingPeriods?.length) return []
  return buildExtraTaxRows(
    responseData.billingPeriods,
    responseData.extraBilling ?? []
  )
}

/** Unidades de período válidas para coleta da tarifa adicional (sem "Preço único"). */
export const getCollectionPeriodUnits = (
  periodUnits: PeriodItem[] = []
): PeriodItem[] => periodUnits.filter((p) => p.unit !== SINGLE_PRICE_UNIT)

/** Cria uma linha de tarifa adicional zerada para um box, com a unidade padrão. */
export const makeExtraTaxRow = (
  box: number,
  periodUnits: PeriodItem[] = []
): BillingTax => {
  const unit = getCollectionPeriodUnits(periodUnits)[0]
  return {
    box,
    price: 0,
    periodTime: 0,
    periodUnit: unit?.unit ?? '',
    periodUnitId: unit?.id ?? '',
  }
}

/**
 * Sincroniza as linhas de tarifa adicional com os boxes presentes nos períodos:
 * preserva os valores já editados, cria linha padrão para boxes novos e remove
 * as de boxes sem período.
 */
export const reconcileExtraTaxRows = (
  current: BillingTax[],
  billingPeriods: DataBillingPeriods[],
  periodUnits: PeriodItem[] = []
): BillingTax[] => {
  const boxes = Array.from(
    new Set(billingPeriods.map((p) => normalizeBox(p.box)))
  )
  return boxes.map(
    (box) =>
      current.find((t) => normalizeBox(t.box) === box) ??
      makeExtraTaxRow(box, periodUnits)
  )
}

/** Aplica uma alteração parcial à linha de tarifa adicional de um box. */
export const updateExtraTaxRow = (
  rows: BillingTax[],
  box: number,
  patch: Partial<BillingTax>
): BillingTax[] =>
  rows.map((t) => (normalizeBox(t.box) === box ? { ...t, ...patch } : t))

/** Patch de unidade de período (id + rótulo) para a tarifa adicional. */
export const buildExtraTaxUnitPatch = (
  periodUnits: PeriodItem[],
  id: string
): Partial<BillingTax> => ({
  periodUnitId: id,
  periodUnit: periodUnits.find((p) => p.id === id)?.unit ?? '',
})

/**
 * Indica se há alguma tarifa adicional incompleta (faltando valor ou tempo de
 * cobrança) para os boxes presentes nos períodos de cobrança.
 */
export const hasIncompleteExtraTax = (
  billingPeriods: DataBillingPeriods[],
  billingTax: BillingTax[]
): boolean => {
  const boxes = Array.from(
    new Set(billingPeriods.map((p) => normalizeBox(p.box)))
  )
  return boxes.some((box) => {
    const tax = billingTax.find((t) => normalizeBox(t.box) === box)
    return !tax || !tax.price || !tax.periodTime
  })
}

/* -------------------------------------------------------------------------- */
/*  Período de cobrança (formulário de inclusão)                              */
/* -------------------------------------------------------------------------- */

export const SINGLE_PRICE_UNIT = 'Preço único'

/** Máximo de preços cadastráveis por tamanho de box. */
const MAX_PRICES_PER_BOX = 8

/** Id da unidade "Preço único" dentre as unidades disponíveis. */
export const getSinglePriceId = (periodUnits?: PeriodItem[]): string =>
  periodUnits?.find((p) => p.unit === SINGLE_PRICE_UNIT)?.id ?? ''

/**
 * Opções de período para o Select, restringindo "Preço único" x demais
 * unidades conforme o tipo já escolhido para o box (estado atual).
 *
 * Regra do legado: "Preço único" só pode ser oferecido quando a operação é
 * limitada (`hasLimitTime`). Sem nenhuma unidade escolhida ainda, a opção
 * "Preço único" só aparece se `hasLimitTime` for verdadeiro.
 */
export const buildPeriodOptions = (
  periodUnits: PeriodItem[],
  selectedUnit: string,
  hasLimitTime: boolean
): { value: string; label: string }[] =>
  periodUnits
    .filter((p) => {
      const isSinglePrice = p.unit === SINGLE_PRICE_UNIT
      if (selectedUnit) {
        return selectedUnit === SINGLE_PRICE_UNIT ? isSinglePrice : !isSinglePrice
      }
      return isSinglePrice ? hasLimitTime : true
    })
    .map((p) => ({ value: p.id, label: p.unit }))

/** Indica se uma linha de cobrança é de "Preço único". */
export const isSinglePriceRow = (
  row: DataBillingPeriods | BillingTax
): boolean =>
  Boolean(row.justForPeriod) || row.periodUnit === SINGLE_PRICE_UNIT

/** Indica se algum período de cobrança usa "Preço único". */
export const isSinglePriceBilling = (rows: DataBillingPeriods[]): boolean =>
  rows.some(isSinglePriceRow)

/**
 * Tipo de unidade já escolhido para o conjunto de cobranças (gate global):
 * "Preço único" se houver alguma linha desse tipo; senão a primeira unidade
 * definida; senão vazio.
 */
export const derivePeriodUnitState = (rows: DataBillingPeriods[]): string => {
  if (isSinglePriceBilling(rows)) return SINGLE_PRICE_UNIT
  return rows.find((r) => r.periodUnit)?.periodUnit ?? ''
}

let rowUidSeq = 0

/** Gera uma chave interna única para uma linha de cobrança em edição. */
export const nextRowUid = (): string => `row-${++rowUidSeq}`

/** Cria uma linha de período de cobrança vazia (editável) para um box. */
export const makeEmptyBillingRow = (box: number): DataBillingPeriods => ({
  uid: nextRowUid(),
  box,
  periodUnitId: '',
  periodUnit: '',
  periodTime: 0,
  price: 0,
  justForPeriod: false,
})

/** Adiciona a chave interna `uid` a linhas vindas da API (para edição). */
export const withRowKeys = (
  rows: DataBillingPeriods[]
): DataBillingPeriods[] => rows.map((r) => ({ ...r, uid: r.uid ?? nextRowUid() }))

/**
 * Preenche `periodUnitId`/`justForPeriod` a partir do nome `periodUnit` das
 * linhas vindas da API (que não retornam o id), usando as unidades de período.
 * Necessário para o Select e para a validação, que dependem do id. Linhas que
 * já têm id (ou que não casam com nenhuma unidade) são mantidas como estão.
 */
export const hydrateBillingPeriodIds = (
  rows: DataBillingPeriods[],
  periodUnits: PeriodItem[]
): DataBillingPeriods[] =>
  rows.map((row) => {
    if (row.periodUnitId || !row.periodUnit) return row
    const unit = periodUnits.find((p) => p.unit === row.periodUnit)
    if (!unit) return row
    return {
      ...row,
      periodUnitId: unit.id,
      justForPeriod: unit.justForPeriod ?? row.justForPeriod ?? false,
    }
  })

/** Remove a chave interna `uid` antes de enviar no payload. */
export const stripRowKeys = (
  rows: DataBillingPeriods[]
): DataBillingPeriods[] =>
  rows.map((row) => {
    const copy = { ...row }
    delete copy.uid
    return copy
  })

/**
 * Indica se ainda é possível adicionar uma linha ao box: respeita o máximo por
 * tamanho e a exclusividade do "Preço único".
 */
export const canAddRowToBox = (
  rows: DataBillingPeriods[],
  box: number
): boolean => {
  const inBox = rows.filter((r) => normalizeBox(r.box) === box)
  if (inBox.length >= MAX_PRICES_PER_BOX) return false
  return !inBox.some(isSinglePriceRow)
}

/** Patch (id + rótulo + flag) ao escolher a unidade de período de uma linha. */
export const buildPeriodUnitPatch = (
  periodUnits: PeriodItem[],
  id: string
): Partial<DataBillingPeriods> => {
  const unit = periodUnits.find((p) => p.id === id)
  return {
    periodUnitId: id,
    periodUnit: unit?.unit ?? '',
    justForPeriod: unit?.justForPeriod ?? false,
  }
}

/** Patch de quantidade de períodos a partir do valor digitado. */
export const buildPeriodTimePatch = (value: string): { periodTime: number } => ({
  periodTime: Number(value),
})

/** Patch de preço (em centavos) a partir do valor digitado. */
export const buildPricePatch = (value: string): { price: number } => ({
  price: digitsToCents(value),
})

/**
 * Valida uma linha de período de cobrança em edição. Retorna a mensagem de erro
 * (pt-BR) ou `null` quando válida. As demais linhas servem para checar
 * duplicidade e exclusividade do preço único no mesmo box.
 */
export const validateBillingRow = (
  row: DataBillingPeriods,
  allRows: DataBillingPeriods[]
): string | null => {
  if (!row.periodUnitId) return 'É obrigatório preencher o período de cobrança'

  const boxNum = normalizeBox(row.box)
  const others = allRows.filter(
    (r) => r.uid !== row.uid && normalizeBox(r.box) === boxNum
  )

  const single = isSinglePriceRow(row)
  const othersHaveSingle = others.some(isSinglePriceRow)
  if ((single && others.length > 0) || (!single && othersHaveSingle)) {
    return 'Já existe preço único para este tamanho de box'
  }

  if (!single && (!row.periodTime || row.periodTime < 1)) {
    return 'É obrigatório definir período'
  }

  if (!row.price || row.price < 100) return 'O valor mínimo é R$ 1,00'

  const duplicate = others.some(
    (r) => r.periodUnit === row.periodUnit && r.periodTime === row.periodTime
  )
  if (duplicate) return 'Período já existente'

  return null
}

/** True se alguma linha de cobrança estiver inválida. */
export const hasInvalidBillingRows = (rows: DataBillingPeriods[]): boolean =>
  rows.some((row) => validateBillingRow(row, rows) !== null)
