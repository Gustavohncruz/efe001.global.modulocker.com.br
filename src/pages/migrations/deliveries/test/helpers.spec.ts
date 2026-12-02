import {
  LegacyDeliveryImportResult,
  LegacyDeliveryTargetState,
  type ILegacyDeliveryListItem,
  type ILegacyDeliveryRow
} from '../../types'
import {
  applyImportResults,
  buildImportPayload,
  buildSummary,
  canReview,
  isDiscardLocked,
  isNewQrEnabled,
  isTargetStateDisabled,
  legacyIdsParam,
  mergeLegacyDeliveries,
  setDiscard,
  setNewQrCode,
  setTargetState
} from '../helpers'

const item = (
  legacyId: number,
  partial: Partial<ILegacyDeliveryListItem> = {}
): ILegacyDeliveryListItem => ({
  index: legacyId,
  legacyId,
  boxTag: 3,
  legacyStatus: 0,
  legacyStatusLabel: 'WAITING_FIRST_PICKUP',
  createdAt: 1,
  expiresAt: 2,
  pickTime: 0,
  residentName: 'Ana',
  residentUnit: 'A 101',
  otherResidents: [],
  suggestedState: LegacyDeliveryTargetState.waitingPickup,
  suggestedDiscard: false,
  imported: false,
  ...partial
})

const lookup = (legacyId: number, hasResident = true) => ({
  legacyId,
  found: true,
  deliveryId: `uuid-${legacyId}`,
  code: `C${legacyId}`,
  residents: hasResident ? [{ name: 'Ana', unit: 'A 101' }] : []
})

const rowsOf = (
  items: ILegacyDeliveryListItem[],
  found: number[],
  hasResident = true
): ILegacyDeliveryRow[] =>
  mergeLegacyDeliveries(
    items,
    found.map((id) => lookup(id, hasResident))
  )

describe('mergeLegacyDeliveries', () => {
  it('preenche estado e descarte sugeridos quando o ews006 achou', () => {
    const [row] = rowsOf([item(1)], [1])

    expect(row.found).toBe(true)
    expect(row.deliveryId).toBe('uuid-1')
    expect(row.targetState).toBe(LegacyDeliveryTargetState.waitingPickup)
    expect(row.discard).toBe(false)
  })

  it('item do ews006 com found=false conta como não achado', () => {
    const [row] = mergeLegacyDeliveries([item(1)], [{ legacyId: 1, found: false }])

    expect(row.found).toBe(false)
    expect(row.discard).toBe(true)
  })

  it('não achada: descarte marcado, travado e sem estado alvo', () => {
    const [row] = rowsOf([item(1)], [])

    expect(row.found).toBe(false)
    expect(row.discard).toBe(true)
    expect(row.targetState).toBeNull()
    expect(isDiscardLocked(row)).toBe(true)
    expect(isTargetStateDisabled(row)).toBe(true)
    expect(isNewQrEnabled(row)).toBe(false)
  })

  it('respeita suggestedDiscard quando achada', () => {
    const [row] = rowsOf(
      [item(1, { suggestedState: null, suggestedDiscard: true })],
      [1]
    )

    expect(row.discard).toBe(true)
    expect(isDiscardLocked(row)).toBe(false)
  })

  it('concatena os legacyIds para a consulta', () => {
    expect(legacyIdsParam([item(1), item(7)])).toBe('1,7')
  })
})

describe('regras de habilitação', () => {
  it('QR novo só com WAITING_PICKUP, achada e com morador', () => {
    const [row] = rowsOf([item(1)], [1])

    expect(isNewQrEnabled(row)).toBe(true)
    expect(
      isNewQrEnabled(setTargetState(row, LegacyDeliveryTargetState.picked))
    ).toBe(false)
    expect(isNewQrEnabled(rowsOf([item(1)], [1], false)[0])).toBe(false)
  })

  it('trocar o estado ou descartar desmarca o QR novo', () => {
    const [row] = rowsOf([item(1)], [1])
    const withQr = setNewQrCode(row, true)

    expect(withQr.newQrCode).toBe(true)
    expect(
      setTargetState(withQr, LegacyDeliveryTargetState.boxPending).newQrCode
    ).toBe(false)
    expect(setDiscard(withQr, true).newQrCode).toBe(false)
  })

  it('não marca QR novo quando a regra não permite', () => {
    const [row] = rowsOf([item(1)], [])

    expect(setNewQrCode(row, true).newQrCode).toBe(false)
  })

  it('linha já importada fica travada e fora do envio', () => {
    const rows = rowsOf([item(1, { imported: true })], [1])

    expect(isDiscardLocked(rows[0])).toBe(true)
    expect(canReview(rows)).toBe(false)
    expect(buildImportPayload(rows, true).items).toEqual([])
  })

  it('não libera revisão com estado alvo faltando', () => {
    const rows = rowsOf([item(1, { suggestedState: null })], [1])

    expect(canReview(rows)).toBe(false)
    expect(canReview([setDiscard(rows[0], true)])).toBe(true)
  })
})

describe('buildImportPayload', () => {
  it('monta item de importação e de descarte', () => {
    const rows = [
      setNewQrCode(rowsOf([item(1)], [1])[0], true),
      rowsOf([item(2)], [])[0]
    ]

    expect(buildImportPayload(rows, true)).toEqual({
      notifyMigration: true,
      items: [
        {
          legacyId: 1,
          deliveryId: 'uuid-1',
          code: 'C1',
          targetState: 'WAITING_PICKUP',
          newQrCode: true,
          discard: false
        },
        { legacyId: 2, newQrCode: false, discard: true }
      ]
    })
  })

  it('notificação só vai com algum QR novo', () => {
    const rows = rowsOf([item(1)], [1])

    expect(buildImportPayload(rows, true).notifyMigration).toBe(false)
  })
})

describe('buildSummary', () => {
  it('separa importadas, QR novo, descartes e conta os moradores', () => {
    const rows = [
      setNewQrCode(
        rowsOf(
          [item(1, { otherResidents: [{ name: 'Bia', unit: 'A 101' }] })],
          [1]
        )[0],
        true
      ),
      setTargetState(
        rowsOf([item(2)], [2])[0],
        LegacyDeliveryTargetState.picked
      ),
      rowsOf([item(3)], [])[0]
    ]

    expect(buildSummary(rows, true)).toEqual({
      imports: [
        { legacyId: 1, targetState: 'WAITING_PICKUP' },
        { legacyId: 2, targetState: 'PICKED' }
      ],
      newQr: [1],
      discards: [3],
      notifyRecipients: 2
    })
    expect(buildSummary(rows, false).notifyRecipients).toBe(0)
  })
})

describe('applyImportResults', () => {
  it('grava o resultado por legacyId e trava a linha concluída', () => {
    const rows = rowsOf([item(1), item(2)], [1, 2])
    const next = applyImportResults(rows, [
      { legacyId: 1, result: LegacyDeliveryImportResult.imported, message: '' },
      { legacyId: 2, result: LegacyDeliveryImportResult.error, message: 'x' }
    ])

    expect(next[0].result?.result).toBe('IMPORTED')
    expect(isDiscardLocked(next[0])).toBe(true)
    expect(isDiscardLocked(next[1])).toBe(false)
  })
})
