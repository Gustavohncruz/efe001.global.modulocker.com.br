import {
  LegacyDeliveryImportResult,
  LegacyDeliveryTargetState,
  type ILegacyDeliveryImportPayload,
  type ILegacyDeliveryImportResultItem,
  type ILegacyDeliveryListItem,
  type ILegacyDeliveryLookupItem,
  type ILegacyDeliveryRow
} from '../types'

const FINAL_RESULTS: LegacyDeliveryImportResult[] = [
  LegacyDeliveryImportResult.imported,
  LegacyDeliveryImportResult.finalized,
  LegacyDeliveryImportResult.discarded,
  LegacyDeliveryImportResult.alreadyImported
]

export interface ILegacyDeliverySummary {
  imports: { legacyId: number; targetState: LegacyDeliveryTargetState }[]
  newQr: number[]
  discards: number[]
  notifyRecipients: number
}

/**
 * @param items encomendas devolvidas pelo device (`legacy-delivery-list`)
 * @param lookup encomendas achadas no ews006 para os mesmos legacyIds
 * @returns uma linha por encomenda do device, com o estado alvo e o descarte
 * já sugeridos; sem correspondência no ews006 o descarte vem marcado
 */
export const mergeLegacyDeliveries = (
  items: ILegacyDeliveryListItem[],
  lookup: ILegacyDeliveryLookupItem[]
): ILegacyDeliveryRow[] => {
  const byLegacyId = new Map(
    lookup.filter((item) => item.found).map((item) => [item.legacyId, item])
  )

  return items.map((item) => {
    const match = byLegacyId.get(item.legacyId)

    return {
      ...item,
      found: Boolean(match),
      hasResident: (match?.residents?.length ?? 0) > 0,
      deliveryId: match?.deliveryId ?? null,
      code: match?.code ?? null,
      targetState: match ? item.suggestedState : null,
      newQrCode: false,
      discard: match ? item.suggestedDiscard : true,
      result: null
    }
  })
}

export const isRowLocked = (row: ILegacyDeliveryRow): boolean =>
  row.imported ||
  (row.result !== null && FINAL_RESULTS.includes(row.result.result))

export const isDiscardLocked = (row: ILegacyDeliveryRow): boolean =>
  isRowLocked(row) || !row.found

export const isTargetStateDisabled = (row: ILegacyDeliveryRow): boolean =>
  isRowLocked(row) || !row.found || row.discard

export const isNewQrEnabled = (row: ILegacyDeliveryRow): boolean =>
  !isRowLocked(row) &&
  !row.discard &&
  row.found &&
  row.hasResident &&
  row.targetState === LegacyDeliveryTargetState.waitingPickup

export const setTargetState = (
  row: ILegacyDeliveryRow,
  targetState: LegacyDeliveryTargetState | null
): ILegacyDeliveryRow => {
  const next = { ...row, targetState }

  return { ...next, newQrCode: next.newQrCode && isNewQrEnabled(next) }
}

export const setDiscard = (
  row: ILegacyDeliveryRow,
  discard: boolean
): ILegacyDeliveryRow => {
  const next = { ...row, discard }

  return { ...next, newQrCode: next.newQrCode && isNewQrEnabled(next) }
}

export const setNewQrCode = (
  row: ILegacyDeliveryRow,
  newQrCode: boolean
): ILegacyDeliveryRow => ({
  ...row,
  newQrCode: newQrCode && isNewQrEnabled(row)
})

export const rowsToSend = (rows: ILegacyDeliveryRow[]): ILegacyDeliveryRow[] =>
  rows.filter((row) => !isRowLocked(row))

export const rowsMissingTargetState = (
  rows: ILegacyDeliveryRow[]
): ILegacyDeliveryRow[] =>
  rowsToSend(rows).filter((row) => !row.discard && !row.targetState)

export const hasAnyNewQrCode = (rows: ILegacyDeliveryRow[]): boolean =>
  rowsToSend(rows).some((row) => row.newQrCode)

export const canReview = (rows: ILegacyDeliveryRow[]): boolean =>
  rowsToSend(rows).length > 0 && rowsMissingTargetState(rows).length === 0

/**
 * @param rows linhas da tabela, inclusive as já importadas (essas não vão)
 * @param notifyMigration marcação do checkbox; só vale com algum QR novo
 * @returns corpo do `legacy-delivery-import`; descarte não leva
 * deliveryId, code nem targetState
 */
export const buildImportPayload = (
  rows: ILegacyDeliveryRow[],
  notifyMigration: boolean
): ILegacyDeliveryImportPayload => ({
  notifyMigration: notifyMigration && hasAnyNewQrCode(rows),
  items: rowsToSend(rows).map((row) =>
    row.discard
      ? { legacyId: row.legacyId, newQrCode: false, discard: true }
      : {
          legacyId: row.legacyId,
          deliveryId: row.deliveryId ?? undefined,
          code: row.code ?? undefined,
          targetState: row.targetState ?? undefined,
          newQrCode: row.newQrCode,
          discard: false
        }
  )
})

/**
 * @returns os blocos do modal de confirmação; a notificação conta o morador
 * principal e os demais de cada encomenda com QR novo, e é zero quando o
 * checkbox está desmarcado
 */
export const buildSummary = (
  rows: ILegacyDeliveryRow[],
  notifyMigration: boolean
): ILegacyDeliverySummary => {
  const pending = rowsToSend(rows)
  const withNewQr = pending.filter((row) => row.newQrCode)

  return {
    imports: pending
      .filter((row) => !row.discard && row.targetState)
      .map((row) => ({
        legacyId: row.legacyId,
        targetState: row.targetState as LegacyDeliveryTargetState
      })),
    newQr: withNewQr.map((row) => row.legacyId),
    discards: pending.filter((row) => row.discard).map((row) => row.legacyId),
    notifyRecipients: notifyMigration
      ? withNewQr.reduce((total, row) => total + 1 + row.otherResidents.length, 0)
      : 0
  }
}

export const applyImportResults = (
  rows: ILegacyDeliveryRow[],
  results: ILegacyDeliveryImportResultItem[]
): ILegacyDeliveryRow[] => {
  const byLegacyId = new Map(results.map((item) => [item.legacyId, item]))

  return rows.map((row) => ({
    ...row,
    result: byLegacyId.get(row.legacyId) ?? row.result
  }))
}

export const legacyIdsParam = (items: ILegacyDeliveryListItem[]): string =>
  items.map((item) => item.legacyId).join(',')
