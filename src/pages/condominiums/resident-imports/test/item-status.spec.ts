import { RESIDENT_IMPORT_ITEM_STATUS } from '@/pages/condominiums/types'
import { ITEM_STATUS_LABEL, ITEM_STATUS_TONE } from '../constants'

it('a linha que virou convite tem label e tom próprios, distintos de sucesso e falha', () => {
  expect(ITEM_STATUS_LABEL[RESIDENT_IMPORT_ITEM_STATUS.Invited]).toBe(
    'Convidado'
  )
  expect(ITEM_STATUS_TONE[RESIDENT_IMPORT_ITEM_STATUS.Invited]).not.toBe(
    ITEM_STATUS_TONE[RESIDENT_IMPORT_ITEM_STATUS.Created]
  )
  expect(ITEM_STATUS_TONE[RESIDENT_IMPORT_ITEM_STATUS.Invited]).not.toBe(
    ITEM_STATUS_TONE[RESIDENT_IMPORT_ITEM_STATUS.Failed]
  )
})

it('o filtro de status das linhas oferece o convidado', () => {
  expect(Object.entries(ITEM_STATUS_LABEL)).toContainEqual([
    'Invited',
    'Convidado'
  ])
})
