import type { IPlanRow, IPlanRowPatch } from '../../types'

export const WHATSAPP_CONFIRM_CONCURRENCY = 3

export interface WhatsappConfirmResult {
  confirmed: number
  failed: number
}

/**
 * @param patch o PATCH da linha; resposta vazia conta como falha
 * @param onProgress recebe quantas linhas já terminaram, com sucesso ou falha
 */
export const confirmWhatsappRows = async (
  rows: IPlanRow[],
  patch: (rowId: number, data: IPlanRowPatch) => Promise<unknown>,
  onProgress?: (done: number) => void,
  concurrency = WHATSAPP_CONFIRM_CONCURRENCY
): Promise<WhatsappConfirmResult> => {
  const result: WhatsappConfirmResult = { confirmed: 0, failed: 0 }
  let next = 0

  const worker = async () => {
    while (next < rows.length) {
      const row = rows[next]
      next += 1

      const saved = await patch(row.id, { phoneWhatsappConfirmed: true }).catch(
        () => undefined
      )

      if (saved) result.confirmed += 1
      else result.failed += 1

      onProgress?.(result.confirmed + result.failed)
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, rows.length) }, worker)
  )

  return result
}
