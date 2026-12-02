import {
  SINGLE_PRICE_UNIT,
  buildExtraTaxFromResponse,
  buildExtraTaxRows,
  buildExtraTaxUnitPatch,
  buildISODateTime,
  buildPeriodOptions,
  buildPeriodTimePatch,
  buildPeriodUnitPatch,
  buildPricePatch,
  canAddRowToBox,
  centsToDecimalString,
  centsToInputValue,
  decimalToCents,
  derivePeriodUnitState,
  digitsToCents,
  findAddedBox,
  findExtraTaxByBox,
  formatBillingPeriodLabel,
  formatBoxTotal,
  formatCurrency,
  formatPeriodCount,
  formatPeriodTime,
  formatPriceInput,
  formatScheduleRange,
  formatTimeDisplay,
  getActiveBoxNumbers,
  getCollectionPeriodUnits,
  getOperationModeLabel,
  getPeriodUnitLabel,
  getSinglePriceId,
  groupBillingByBox,
  groupByBoxSize,
  gvModeToFormValue,
  hasIncompleteExtraTax,
  hasInvalidBillingRows,
  hasSinglePriceBilling,
  hydrateBillingPeriodIds,
  isSinglePriceBilling,
  isSinglePriceRow,
  makeEmptyBillingRow,
  makeExtraTaxRow,
  nextRowUid,
  normalizeBillingBoxes,
  normalizeBox,
  parseOwner,
  reconcileExtraTaxRows,
  stripRowKeys,
  sumPrices,
  toOperationBasePayload,
  toOperationFormValues,
  updateExtraTaxRow,
  validateBillingRow,
  withRowKeys,
} from '../transformers'
import type {
  BillingTax,
  DataBillingPeriods,
  IOperationFormValues,
  OperationSettingResponse,
  PeriodItem,
} from '../types'

/**
 * @param value texto com o espaço fixo que o `Intl` insere após "R$"
 * @returns o mesmo texto com espaço comum, comparável em qualquer ambiente
 */
const brl = (value: string): string => value.replace(/\u00a0/g, ' ')

const periodUnits: PeriodItem[] = [
  { id: 'u-min', unit: 'Minuto', justForPeriod: false },
  { id: 'u-hora', unit: 'Hora', justForPeriod: false },
  { id: 'u-dia', unit: 'Dia', justForPeriod: false },
  { id: 'u-unico', unit: 'Preço único', justForPeriod: true },
]

const row = (overrides: Partial<DataBillingPeriods> = {}): DataBillingPeriods => ({
  uid: 'row-a',
  box: 0,
  periodUnitId: 'u-hora',
  periodUnit: 'Hora',
  periodTime: 1,
  price: 500,
  justForPeriod: false,
  ...overrides,
})

const response = (
  overrides: Partial<OperationSettingResponse> = {}
): OperationSettingResponse => ({
  id: 'op-1',
  name: 'Operação A',
  ownerId: 'owner-1',
  ownerName: 'Empresa A',
  hasPayment: true,
  pixEnabled: true,
  creditCardEnabled: true,
  debitCardEnabled: true,
  hasLimitTime: false,
  gvOperationMode: 'Binary',
  showMultipleAskToFinish: false,
  createdAt: '2025-08-03T10:00:00.000Z',
  state: 'active',
  billingPeriods: [],
  daysSettings: [],
  ...overrides,
})

describe('Valores monetários', () => {
  describe('formatCurrency', () => {
    it('deve formatar centavos como moeda BRL', () => {
      expect(brl(formatCurrency(105))).toBe('R$ 1,05')
      expect(brl(formatCurrency(123456))).toBe('R$ 1.234,56')
    })

    it('deve devolver "R$ 0,00" para valor ausente ou não numérico', () => {
      expect(formatCurrency()).toBe('R$ 0,00')
      expect(formatCurrency(null)).toBe('R$ 0,00')
      expect(formatCurrency(Number('abc'))).toBe('R$ 0,00')
    })

    it('deve formatar zero', () => {
      expect(brl(formatCurrency(0))).toBe('R$ 0,00')
    })
  })

  describe('centsToDecimalString e centsToInputValue', () => {
    it('deve converter centavos para decimal com ponto', () => {
      expect(centsToDecimalString(105)).toBe('1.05')
      expect(centsToDecimalString(0)).toBe('0.00')
      expect(centsToDecimalString()).toBe('0.00')
    })

    it('deve converter centavos para o valor exibido no input (vírgula)', () => {
      expect(centsToInputValue(105)).toBe('1,05')
      expect(centsToInputValue(1000)).toBe('10,00')
    })
  })

  describe('digitsToCents', () => {
    it('deve interpretar somente os dígitos como centavos', () => {
      expect(digitsToCents('1,05')).toBe(105)
      expect(digitsToCents('R$ 12,34')).toBe(1234)
    })

    it('deve devolver 0 sem dígitos', () => {
      expect(digitsToCents('')).toBe(0)
      expect(digitsToCents('R$')).toBe(0)
    })
  })

  describe('decimalToCents', () => {
    it('deve converter reais em centavos aceitando vírgula, ponto e número', () => {
      expect(decimalToCents('1,05')).toBe(105)
      expect(decimalToCents('1.05')).toBe(105)
      expect(decimalToCents(1.05)).toBe(105)
    })

    it('deve devolver 0 para texto inválido', () => {
      expect(decimalToCents('abc')).toBe(0)
    })

    it('deve arredondar frações de centavo', () => {
      expect(decimalToCents('1.006')).toBe(101)
      expect(decimalToCents('1.004')).toBe(100)
    })
  })

  describe('formatPriceInput', () => {
    it('deve normalizar os dígitos digitados para "inteiro.decimal"', () => {
      expect(formatPriceInput('105')).toBe('1.05')
      expect(formatPriceInput('12')).toBe('0.12')
      expect(formatPriceInput('')).toBe('0.00')
      expect(formatPriceInput('R$ 1.234,56')).toBe('1234.56')
    })
  })
})

describe('normalizeBox', () => {
  it('deve manter o índice numérico', () => {
    expect(normalizeBox(3)).toBe(3)
  })

  it('deve converter a sigla no índice', () => {
    expect(normalizeBox('P')).toBe(0)
    expect(normalizeBox('XG')).toBe(4)
  })

  it('deve devolver -1 para sigla desconhecida', () => {
    expect(normalizeBox('ZZ')).toBe(-1)
  })
})

describe('Rótulos e textos', () => {
  describe('getOperationModeLabel', () => {
    it('deve traduzir os modos da API e do formulário', () => {
      expect(getOperationModeLabel('Binary')).toBe('Único (1 Depósito / 1 Retirada)')
      expect(getOperationModeLabel('MultipleDoorOpenings')).toBe('Livre')
      expect(getOperationModeLabel(0)).toBe('Único (1 Depósito / 1 Retirada)')
      expect(getOperationModeLabel(1)).toBe('Livre')
    })

    it('deve devolver o valor cru quando não há rótulo', () => {
      expect(getOperationModeLabel(9)).toBe('9')
    })
  })

  describe('formatPeriodCount', () => {
    it('deve pluralizar a quantidade de períodos', () => {
      expect(formatPeriodCount(1)).toBe('1 período')
      expect(formatPeriodCount(3)).toBe('3 períodos')
    })
  })

  describe('formatPeriodTime', () => {
    it('deve pluralizar a unidade quando o tempo é maior que 1', () => {
      expect(formatPeriodTime(1, 'Hora')).toBe('1 Hora')
      expect(formatPeriodTime(2, 'Hora')).toBe('2 Horas')
    })

    it('deve devolver "-" sem tempo ou sem unidade', () => {
      expect(formatPeriodTime(0, 'Hora')).toBe('-')
      expect(formatPeriodTime(2)).toBe('-')
      expect(formatPeriodTime()).toBe('-')
    })
  })

  describe('formatBillingPeriodLabel', () => {
    it('deve rotular "Preço único" pela flag justForPeriod', () => {
      expect(formatBillingPeriodLabel(row({ justForPeriod: true }))).toBe(
        'Preço único'
      )
    })

    it('deve rotular "Preço único" pela unidade', () => {
      expect(
        formatBillingPeriodLabel(row({ periodUnit: SINGLE_PRICE_UNIT }))
      ).toBe('Preço único')
    })

    it('deve rotular tempo + unidade nos demais casos', () => {
      expect(formatBillingPeriodLabel(row({ periodTime: 2 }))).toBe('2 Horas')
    })
  })

  describe('getPeriodUnitLabel', () => {
    it('deve achar o rótulo pelo id', () => {
      expect(getPeriodUnitLabel(periodUnits, 'u-dia')).toBe('Dia')
    })

    it('deve usar o fallback e depois "-" quando o id não existe', () => {
      expect(getPeriodUnitLabel(periodUnits, 'x', 'Hora')).toBe('Hora')
      expect(getPeriodUnitLabel(periodUnits, 'x')).toBe('-')
    })
  })
})

describe('Agrupamentos e agregações', () => {
  describe('groupByBoxSize', () => {
    it('deve devolver sempre os cinco grupos, na ordem P..XG', () => {
      const groups = groupByBoxSize([row({ box: 0 }), row({ box: 'M' })])
      expect(groups).toHaveLength(5)
      expect(groups.map((g) => g.label)).toEqual(['P', 'M', 'G', 'GG', 'XG'])
    })

    it('deve distribuir os itens pelo box, aceitando sigla e índice', () => {
      const groups = groupByBoxSize([
        row({ box: 0 }),
        row({ box: 'M' }),
        row({ box: 1 }),
      ])
      expect(groups[0].items).toHaveLength(1)
      expect(groups[1].items).toHaveLength(2)
      expect(groups[2].items).toHaveLength(0)
    })
  })

  describe('sumPrices e formatBoxTotal', () => {
    it('deve somar os preços tratando itens sem preço', () => {
      expect(sumPrices([{ price: 500 }, { price: 250 }, {}])).toBe(750)
    })

    it('deve montar o resumo do box', () => {
      expect(brl(formatBoxTotal([{ price: 500 }, { price: 250 }]))).toBe(
        '2 períodos · R$ 7,50'
      )
    })

    it('deve devolver texto vazio sem itens', () => {
      expect(formatBoxTotal([])).toBe('')
    })
  })

  describe('getActiveBoxNumbers e findAddedBox', () => {
    it('deve listar só os boxes que têm itens', () => {
      const groups = groupByBoxSize([row({ box: 1 }), row({ box: 3 })])
      expect(getActiveBoxNumbers(groups)).toEqual([1, 3])
    })

    it('deve achar o box recém-incluído', () => {
      expect(findAddedBox([0, 1], [0, 1, 2])).toBe(2)
    })

    it('deve devolver undefined quando nada foi incluído', () => {
      expect(findAddedBox([0, 1], [0])).toBeUndefined()
    })
  })

  describe('findExtraTaxByBox', () => {
    const extraTax: BillingTax[] = [
      { box: 'M', price: 100 },
      { box: 2, price: 200 },
    ]

    it('deve achar a tarifa pelo box, normalizando a sigla', () => {
      expect(findExtraTaxByBox(extraTax, 1)?.price).toBe(100)
      expect(findExtraTaxByBox(extraTax, 2)?.price).toBe(200)
    })

    it('deve devolver undefined para box sem tarifa', () => {
      expect(findExtraTaxByBox(extraTax, 4)).toBeUndefined()
    })
  })

  describe('groupBillingByBox', () => {
    it('deve devolver lista vazia sem períodos', () => {
      expect(groupBillingByBox(response())).toEqual([])
    })

    it('deve agrupar por box na ordem P..XG e anexar a tarifa adicional', () => {
      const grouped = groupBillingByBox(
        response({
          billingPeriods: [
            { box: 'M', price: 100 },
            { box: 'P', price: 200 },
            { box: 'M', price: 300 },
          ],
          extraBilling: [{ box: 1, price: 999 }],
        })
      )

      expect(grouped.map((g) => g.box)).toEqual(['P', 'M'])
      expect(grouped[0].periods).toHaveLength(1)
      expect(grouped[0].extra).toBeUndefined()
      expect(grouped[1].periods).toHaveLength(2)
      expect(grouped[1].extra?.price).toBe(999)
    })
  })
})

describe('Datas e horários', () => {
  describe('formatTimeDisplay', () => {
    it('deve formatar a hora local do ISO', () => {
      expect(formatTimeDisplay('2025-08-03T07:05:00')).toBe('07:05')
    })

    it('deve devolver "--:--" para ISO inválido', () => {
      expect(formatTimeDisplay('não-é-data')).toBe('--:--')
    })
  })

  describe('formatScheduleRange', () => {
    it('deve exibir só as horas quando vale para todos os dias', () => {
      expect(
        formatScheduleRange({
          allDays: true,
          start: '2025-08-03T07:00:00',
          end: '2025-08-03T18:30:00',
        })
      ).toBe('07:00 — 18:30')
    })

    it('deve exibir data e hora quando não é todos os dias', () => {
      expect(
        formatScheduleRange({
          allDays: false,
          start: '2025-08-03T07:00:00',
          end: '2025-08-04T18:30:00',
        })
      ).toBe('03/08/2025 07:00 — 04/08/2025 18:30')
    })
  })

  describe('buildISODateTime', () => {
    it('deve montar um ISO com a hora e o minuto informados', () => {
      const iso = buildISODateTime('2025-08-03', '7', '30')
      const date = new Date(iso)
      expect(date.getHours()).toBe(7)
      expect(date.getMinutes()).toBe(30)
      expect(date.getSeconds()).toBe(0)
      expect(date.getMilliseconds()).toBe(0)
    })

    it('deve devolver hora legível pelo formatTimeDisplay', () => {
      expect(formatTimeDisplay(buildISODateTime('2025-08-03', '18', '05'))).toBe(
        '18:05'
      )
    })
  })
})

describe('Conversão response <-> formulário', () => {
  describe('parseOwner', () => {
    it('deve quebrar "id_nome" em id e nome', () => {
      expect(parseOwner('owner-1_Empresa A')).toEqual({
        ownerId: 'owner-1',
        ownerName: 'Empresa A',
      })
    })

    it('deve preservar underscores do nome', () => {
      expect(parseOwner('owner-1_Empresa_A')).toEqual({
        ownerId: 'owner-1',
        ownerName: 'Empresa_A',
      })
    })

    it('deve tratar valor sem underscore como id', () => {
      expect(parseOwner('owner-1')).toEqual({ ownerId: 'owner-1', ownerName: '' })
    })

    it('deve devolver vazios sem valor', () => {
      expect(parseOwner()).toEqual({ ownerId: '', ownerName: '' })
      expect(parseOwner('')).toEqual({ ownerId: '', ownerName: '' })
    })
  })

  describe('gvModeToFormValue', () => {
    it('deve mapear os modos da API para o valor do formulário', () => {
      expect(gvModeToFormValue('Binary')).toBe('0')
      expect(gvModeToFormValue(0)).toBe('0')
      expect(gvModeToFormValue('MultipleDoorOpenings')).toBe('1')
      expect(gvModeToFormValue(1)).toBe('1')
    })

    it('deve devolver o valor cru como string quando não reconhece o modo', () => {
      expect(gvModeToFormValue(7)).toBe('7')
      expect(gvModeToFormValue('')).toBe('')
    })
  })

  describe('toOperationFormValues', () => {
    it('deve montar o campo owner como "id_nome"', () => {
      expect(toOperationFormValues(response()).owner).toBe('owner-1_Empresa A')
    })

    it('deve deixar owner vazio quando não há ownerId', () => {
      expect(toOperationFormValues(response({ ownerId: '' })).owner).toBe('')
    })

    it('deve traduzir a modalidade para o valor do formulário', () => {
      expect(
        toOperationFormValues(response({ gvOperationMode: 'MultipleDoorOpenings' }))
          .operationMode
      ).toBe('1')
    })

    it('deve aplicar os padrões sem resposta da API', () => {
      expect(toOperationFormValues()).toEqual({
        name: '',
        owner: '',
        operationMode: '',
        showMultipleAskToFinish: false,
        hasPayment: true,
        pixEnabled: true,
        creditCardEnabled: true,
        debitCardEnabled: true,
        hasLimitTime: false,
      })
    })

    it('deve preservar as flags desligadas vindas da API', () => {
      const values = toOperationFormValues(
        response({ hasPayment: false, pixEnabled: false, hasLimitTime: true })
      )
      expect(values.hasPayment).toBe(false)
      expect(values.pixEnabled).toBe(false)
      expect(values.hasLimitTime).toBe(true)
    })
  })

  describe('toOperationBasePayload', () => {
    const values: IOperationFormValues = {
      name: 'Operação A',
      owner: 'owner-1_Empresa A',
      operationMode: '1',
      showMultipleAskToFinish: true,
      hasPayment: true,
      pixEnabled: true,
      creditCardEnabled: false,
      debitCardEnabled: true,
      hasLimitTime: true,
    }

    const daysSettings = [
      { allDays: true, start: '2025-08-03T07:00:00', end: '2025-08-03T18:00:00' },
    ]

    it('deve separar o owner em ownerId e ownerName', () => {
      const payload = toOperationBasePayload(values, daysSettings)
      expect(payload.ownerId).toBe('owner-1')
      expect(payload.ownerName).toBe('Empresa A')
    })

    it('deve enviar a modalidade como número', () => {
      expect(toOperationBasePayload(values, daysSettings).gvOperationMode).toBe(1)
    })

    it('deve repassar as flags e o período de operação', () => {
      const payload = toOperationBasePayload(values, daysSettings)
      expect(payload).toMatchObject({
        name: 'Operação A',
        showMultipleAskToFinish: true,
        hasPayment: true,
        creditCardEnabled: false,
        hasLimitTime: true,
        daysSettings,
      })
    })

    it('não deve enviar os campos de formulário owner e operationMode', () => {
      const payload = toOperationBasePayload(values, daysSettings)
      expect(payload).not.toHaveProperty('owner')
      expect(payload).not.toHaveProperty('operationMode')
    })

    it('deve incluir o id só quando informado', () => {
      expect(toOperationBasePayload(values, daysSettings)).not.toHaveProperty('id')
      expect(toOperationBasePayload(values, daysSettings, 'op-1').id).toBe('op-1')
    })
  })

  describe('hasSinglePriceBilling', () => {
    it('deve detectar preço único nos períodos da resposta', () => {
      expect(
        hasSinglePriceBilling(
          response({ billingPeriods: [{ box: 0, periodUnit: SINGLE_PRICE_UNIT }] })
        )
      ).toBe(true)
    })

    it('deve devolver false sem preço único e sem resposta', () => {
      expect(
        hasSinglePriceBilling(
          response({ billingPeriods: [{ box: 0, periodUnit: 'Hora' }] })
        )
      ).toBe(false)
      expect(hasSinglePriceBilling()).toBe(false)
    })
  })

  describe('normalizeBillingBoxes', () => {
    it('deve trocar a sigla do box pelo índice', () => {
      expect(
        normalizeBillingBoxes([{ box: 'M' }, { box: 'XG' }, { box: 2 }]).map(
          (r) => r.box
        )
      ).toEqual([1, 4, 2])
    })

    it('deve devolver lista vazia sem períodos', () => {
      expect(normalizeBillingBoxes()).toEqual([])
    })
  })
})

describe('Tarifa adicional', () => {
  describe('buildExtraTaxRows', () => {
    it('deve gerar uma linha por box presente nos períodos', () => {
      const rows = buildExtraTaxRows([{ box: 'M' }, { box: 'M' }, { box: 2 }])
      expect(rows.map((r) => r.box)).toEqual([1, 2])
    })

    it('deve reaproveitar os valores existentes em extraBilling', () => {
      const [tax] = buildExtraTaxRows(
        [{ box: 'M' }],
        [{ box: 1, price: 500, periodTime: 2, periodUnit: 'Hora', periodUnitId: 'u-hora' }]
      )
      expect(tax).toEqual({
        box: 1,
        price: 500,
        periodTime: 2,
        periodUnit: 'Hora',
        periodUnitId: 'u-hora',
      })
    })

    it('deve zerar a linha do box sem tarifa cadastrada', () => {
      const [tax] = buildExtraTaxRows([{ box: 0 }])
      expect(tax).toEqual({
        box: 0,
        price: 0,
        periodTime: 0,
        periodUnit: '',
        periodUnitId: '',
      })
    })
  })

  describe('buildExtraTaxFromResponse', () => {
    it('deve devolver lista vazia sem períodos de cobrança', () => {
      expect(buildExtraTaxFromResponse(response())).toEqual([])
      expect(buildExtraTaxFromResponse()).toEqual([])
    })

    it('deve montar as linhas a partir dos períodos da resposta', () => {
      const rows = buildExtraTaxFromResponse(
        response({
          billingPeriods: [{ box: 'P' }, { box: 'G' }],
          extraBilling: [{ box: 'G', price: 300 }],
        })
      )
      expect(rows).toHaveLength(2)
      expect(rows[1]).toMatchObject({ box: 2, price: 300 })
    })
  })

  describe('getCollectionPeriodUnits', () => {
    it('deve remover a unidade "Preço único"', () => {
      expect(getCollectionPeriodUnits(periodUnits).map((p) => p.unit)).toEqual([
        'Minuto',
        'Hora',
        'Dia',
      ])
    })

    it('deve devolver lista vazia sem unidades', () => {
      expect(getCollectionPeriodUnits()).toEqual([])
    })
  })

  describe('makeExtraTaxRow', () => {
    it('deve usar a primeira unidade de coleta como padrão', () => {
      expect(makeExtraTaxRow(2, periodUnits)).toEqual({
        box: 2,
        price: 0,
        periodTime: 0,
        periodUnit: 'Minuto',
        periodUnitId: 'u-min',
      })
    })

    it('deve montar a linha sem unidade quando não há unidades', () => {
      expect(makeExtraTaxRow(0)).toMatchObject({ periodUnit: '', periodUnitId: '' })
    })
  })

  describe('reconcileExtraTaxRows', () => {
    it('deve preservar a linha já editada do box', () => {
      const current: BillingTax[] = [{ box: 1, price: 500, periodTime: 2 }]
      const rows = reconcileExtraTaxRows(current, [row({ box: 'M' })], periodUnits)
      expect(rows).toEqual(current)
    })

    it('deve criar linha padrão para box novo', () => {
      const rows = reconcileExtraTaxRows(
        [{ box: 1, price: 500 }],
        [row({ box: 1 }), row({ box: 3 })],
        periodUnits
      )
      expect(rows.map((r) => r.box)).toEqual([1, 3])
      expect(rows[1]).toMatchObject({ price: 0, periodUnitId: 'u-min' })
    })

    it('deve remover a linha de box que não tem mais período', () => {
      const rows = reconcileExtraTaxRows(
        [
          { box: 1, price: 500 },
          { box: 3, price: 700 },
        ],
        [row({ box: 1 })],
        periodUnits
      )
      expect(rows.map((r) => r.box)).toEqual([1])
    })
  })

  describe('updateExtraTaxRow', () => {
    it('deve aplicar o patch só na linha do box, normalizando a sigla', () => {
      const rows = updateExtraTaxRow(
        [
          { box: 'M', price: 0 },
          { box: 2, price: 0 },
        ],
        1,
        { price: 900 }
      )
      expect(rows[0].price).toBe(900)
      expect(rows[1].price).toBe(0)
    })
  })

  describe('buildExtraTaxUnitPatch', () => {
    it('deve montar id e rótulo da unidade escolhida', () => {
      expect(buildExtraTaxUnitPatch(periodUnits, 'u-dia')).toEqual({
        periodUnitId: 'u-dia',
        periodUnit: 'Dia',
      })
    })

    it('deve deixar o rótulo vazio para id desconhecido', () => {
      expect(buildExtraTaxUnitPatch(periodUnits, 'x')).toEqual({
        periodUnitId: 'x',
        periodUnit: '',
      })
    })
  })

  describe('hasIncompleteExtraTax', () => {
    const complete: BillingTax = {
      box: 1,
      price: 500,
      periodTime: 2,
      periodUnit: 'Hora',
      periodUnitId: 'u-hora',
    }

    it('deve devolver false quando todos os boxes têm tarifa completa', () => {
      expect(hasIncompleteExtraTax([row({ box: 'M' })], [complete])).toBe(false)
    })

    it('deve acusar box sem nenhuma tarifa', () => {
      expect(hasIncompleteExtraTax([row({ box: 3 })], [complete])).toBe(true)
    })

    it('deve acusar tarifa sem valor ou sem tempo de cobrança', () => {
      expect(
        hasIncompleteExtraTax([row({ box: 1 })], [{ ...complete, price: 0 }])
      ).toBe(true)
      expect(
        hasIncompleteExtraTax([row({ box: 1 })], [{ ...complete, periodTime: 0 }])
      ).toBe(true)
    })
  })
})

describe('Período de cobrança', () => {
  describe('getSinglePriceId', () => {
    it('deve achar o id da unidade "Preço único"', () => {
      expect(getSinglePriceId(periodUnits)).toBe('u-unico')
    })

    it('deve devolver vazio quando a unidade não está na lista', () => {
      expect(getSinglePriceId([periodUnits[0]])).toBe('')
      expect(getSinglePriceId()).toBe('')
    })
  })

  describe('buildPeriodOptions', () => {
    it('deve oferecer "Preço único" sem escolha prévia só na operação limitada', () => {
      expect(
        buildPeriodOptions(periodUnits, '', true).map((o) => o.label)
      ).toContain(SINGLE_PRICE_UNIT)
      expect(
        buildPeriodOptions(periodUnits, '', false).map((o) => o.label)
      ).not.toContain(SINGLE_PRICE_UNIT)
    })

    it('deve oferecer apenas "Preço único" quando já foi escolhido', () => {
      expect(buildPeriodOptions(periodUnits, SINGLE_PRICE_UNIT, true)).toEqual([
        { value: 'u-unico', label: SINGLE_PRICE_UNIT },
      ])
    })

    it('deve excluir "Preço único" quando outra unidade já foi escolhida', () => {
      expect(
        buildPeriodOptions(periodUnits, 'Hora', true).map((o) => o.label)
      ).toEqual(['Minuto', 'Hora', 'Dia'])
    })

    it('deve devolver value/label a partir de id/unit', () => {
      expect(buildPeriodOptions([periodUnits[1]], '', false)).toEqual([
        { value: 'u-hora', label: 'Hora' },
      ])
    })
  })

  describe('isSinglePriceRow e isSinglePriceBilling', () => {
    it('deve detectar preço único pela flag ou pela unidade', () => {
      expect(isSinglePriceRow(row({ justForPeriod: true }))).toBe(true)
      expect(isSinglePriceRow(row({ periodUnit: SINGLE_PRICE_UNIT }))).toBe(true)
      expect(isSinglePriceRow(row())).toBe(false)
    })

    it('deve detectar preço único em qualquer linha do conjunto', () => {
      expect(isSinglePriceBilling([row(), row({ justForPeriod: true })])).toBe(true)
      expect(isSinglePriceBilling([row(), row()])).toBe(false)
      expect(isSinglePriceBilling([])).toBe(false)
    })
  })

  describe('derivePeriodUnitState', () => {
    it('deve devolver "Preço único" quando há linha desse tipo', () => {
      expect(derivePeriodUnitState([row(), row({ justForPeriod: true })])).toBe(
        SINGLE_PRICE_UNIT
      )
    })

    it('deve devolver a primeira unidade definida', () => {
      expect(
        derivePeriodUnitState([row({ periodUnit: '' }), row({ periodUnit: 'Dia' })])
      ).toBe('Dia')
    })

    it('deve devolver vazio sem nenhuma unidade escolhida', () => {
      expect(derivePeriodUnitState([])).toBe('')
      expect(derivePeriodUnitState([row({ periodUnit: '' })])).toBe('')
    })
  })

  describe('nextRowUid', () => {
    it('deve gerar chaves distintas', () => {
      expect(nextRowUid()).not.toBe(nextRowUid())
    })
  })

  describe('makeEmptyBillingRow', () => {
    it('deve criar uma linha zerada com chave interna', () => {
      const empty = makeEmptyBillingRow(2)
      expect(empty).toMatchObject({
        box: 2,
        periodUnitId: '',
        periodUnit: '',
        periodTime: 0,
        price: 0,
        justForPeriod: false,
      })
      expect(empty.uid).toBeTruthy()
    })
  })

  describe('withRowKeys e stripRowKeys', () => {
    it('deve acrescentar uid às linhas vindas da API', () => {
      const rows = withRowKeys([{ box: 0 }, { box: 1 }])
      expect(rows.every((r) => Boolean(r.uid))).toBe(true)
      expect(rows[0].uid).not.toBe(rows[1].uid)
    })

    it('deve preservar o uid já existente', () => {
      expect(withRowKeys([{ box: 0, uid: 'row-fixo' }])[0].uid).toBe('row-fixo')
    })

    it('deve remover o uid antes de enviar, sem alterar a origem', () => {
      const rows = [row({ uid: 'row-1' })]
      expect(stripRowKeys(rows)[0]).not.toHaveProperty('uid')
      expect(rows[0].uid).toBe('row-1')
    })
  })

  describe('hydrateBillingPeriodIds', () => {
    it('deve preencher id e justForPeriod pelo nome da unidade', () => {
      const [hydrated] = hydrateBillingPeriodIds(
        [{ box: 0, periodUnit: SINGLE_PRICE_UNIT }],
        periodUnits
      )
      expect(hydrated).toMatchObject({
        periodUnitId: 'u-unico',
        justForPeriod: true,
      })
    })

    it('deve manter a linha que já tem id', () => {
      const original = { box: 0, periodUnit: 'Hora', periodUnitId: 'outro' }
      expect(hydrateBillingPeriodIds([original], periodUnits)[0]).toBe(original)
    })

    it('deve manter a linha sem unidade ou com unidade desconhecida', () => {
      const noUnit = { box: 0 }
      const unknown = { box: 0, periodUnit: 'Semana' }
      expect(hydrateBillingPeriodIds([noUnit], periodUnits)[0]).toBe(noUnit)
      expect(hydrateBillingPeriodIds([unknown], periodUnits)[0]).toBe(unknown)
    })
  })

  describe('canAddRowToBox', () => {
    const rowsOfBox = (box: number, total: number) =>
      Array.from({ length: total }, (_, i) =>
        row({ box, uid: `row-${box}-${i}` })
      )

    it('deve permitir incluir enquanto há espaço no box', () => {
      expect(canAddRowToBox(rowsOfBox(0, 7), 0)).toBe(true)
    })

    it('deve bloquear ao atingir oito preços no box', () => {
      expect(canAddRowToBox(rowsOfBox(0, 8), 0)).toBe(false)
    })

    it('deve bloquear quando o box já tem preço único', () => {
      expect(canAddRowToBox([row({ box: 0, justForPeriod: true })], 0)).toBe(false)
    })

    it('deve considerar só as linhas do próprio box', () => {
      expect(canAddRowToBox(rowsOfBox(1, 8), 0)).toBe(true)
    })
  })

  describe('Patches de linha', () => {
    it('deve montar o patch da unidade com id, rótulo e flag', () => {
      expect(buildPeriodUnitPatch(periodUnits, 'u-unico')).toEqual({
        periodUnitId: 'u-unico',
        periodUnit: SINGLE_PRICE_UNIT,
        justForPeriod: true,
      })
    })

    it('deve zerar rótulo e flag para id desconhecido', () => {
      expect(buildPeriodUnitPatch(periodUnits, 'x')).toEqual({
        periodUnitId: 'x',
        periodUnit: '',
        justForPeriod: false,
      })
    })

    it('deve montar o patch de quantidade de períodos', () => {
      expect(buildPeriodTimePatch('3')).toEqual({ periodTime: 3 })
    })

    it('deve montar o patch de preço em centavos', () => {
      expect(buildPricePatch('12,34')).toEqual({ price: 1234 })
    })
  })

  describe('validateBillingRow', () => {
    it('deve aceitar uma linha completa e sem conflito', () => {
      const valid = row({ periodTime: 1, price: 500 })
      expect(validateBillingRow(valid, [valid])).toBeNull()
    })

    it('deve exigir o período de cobrança', () => {
      const invalid = row({ periodUnitId: '' })
      expect(validateBillingRow(invalid, [invalid])).toBe(
        'É obrigatório preencher o período de cobrança'
      )
    })

    it('deve recusar preço único quando o box já tem outras linhas', () => {
      const single = row({ uid: 'row-1', justForPeriod: true, periodUnitId: 'u-unico' })
      const other = row({ uid: 'row-2' })
      expect(validateBillingRow(single, [single, other])).toBe(
        'Já existe preço único para este tamanho de box'
      )
    })

    it('deve recusar linha comum quando o box já tem preço único', () => {
      const single = row({ uid: 'row-1', justForPeriod: true, periodUnitId: 'u-unico' })
      const other = row({ uid: 'row-2' })
      expect(validateBillingRow(other, [single, other])).toBe(
        'Já existe preço único para este tamanho de box'
      )
    })

    it('deve exigir período para linha que não é preço único', () => {
      const invalid = row({ periodTime: 0 })
      expect(validateBillingRow(invalid, [invalid])).toBe(
        'É obrigatório definir período'
      )
    })

    it('deve dispensar o período na linha de preço único', () => {
      const single = row({
        justForPeriod: true,
        periodUnitId: 'u-unico',
        periodTime: 0,
      })
      expect(validateBillingRow(single, [single])).toBeNull()
    })

    it('deve exigir valor mínimo de R$ 1,00', () => {
      expect(validateBillingRow(row({ price: 0 }), [row({ price: 0 })])).toBe(
        'O valor mínimo é R$ 1,00'
      )
      expect(validateBillingRow(row({ price: 99 }), [row({ price: 99 })])).toBe(
        'O valor mínimo é R$ 1,00'
      )
    })

    it('deve recusar período repetido no mesmo box', () => {
      const first = row({ uid: 'row-1' })
      const second = row({ uid: 'row-2' })
      expect(validateBillingRow(second, [first, second])).toBe('Período já existente')
    })

    it('deve aceitar o mesmo período em box diferente', () => {
      const first = row({ uid: 'row-1', box: 0 })
      const second = row({ uid: 'row-2', box: 1 })
      expect(validateBillingRow(second, [first, second])).toBeNull()
    })
  })

  describe('hasInvalidBillingRows', () => {
    it('deve devolver false quando todas as linhas são válidas', () => {
      expect(
        hasInvalidBillingRows([
          row({ uid: 'row-1', box: 0, periodTime: 1 }),
          row({ uid: 'row-2', box: 0, periodTime: 2 }),
        ])
      ).toBe(false)
    })

    it('deve devolver true com qualquer linha inválida', () => {
      expect(
        hasInvalidBillingRows([row({ uid: 'row-1' }), row({ uid: 'row-2', price: 0 })])
      ).toBe(true)
    })

    it('deve devolver false para conjunto vazio', () => {
      expect(hasInvalidBillingRows([])).toBe(false)
    })
  })
})
