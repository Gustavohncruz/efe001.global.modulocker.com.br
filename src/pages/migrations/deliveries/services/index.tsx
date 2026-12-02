import { useGetCondoModulockers } from '@/services/condominiums'
import {
  useGetLegacyDeliveryLookupService,
  usePostLegacyDeliveryProcedureService
} from '@/services/migrations'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'
import type {
  ILegacyDeliveryImportPayload,
  ILegacyDeliveryImportResponse,
  ILegacyDeliveryListResponse,
  ILegacyDeliveryRow,
  ILegacyDeliveryUndoRedoResponse
} from '../../types'
import { legacyIdsParam, mergeLegacyDeliveries } from '../helpers'

const PROCEDURE_OK_CODE = 200
const PROCEDURE_NO_REPLY_CODE = 502

const PROCEDURE_LIST = 'legacy-delivery-list'
const PROCEDURE_IMPORT = 'legacy-delivery-import'
const PROCEDURE_UNDO = 'legacy-delivery-undo'
const PROCEDURE_REDO = 'legacy-delivery-redo'

const UNEXPECTED_RESPONSE = 'O device respondeu sem o conteúdo esperado.'
const NO_REPLY_RESPONSE =
  'O device não respondeu a tempo. O resultado é desconhecido: recarregue a lista e confira as encomendas já importadas antes de tentar de novo.'

const unwrap = <T,>(envelope: { code: number | string; response?: T }): T => {
  if (Number(envelope?.code) === PROCEDURE_NO_REPLY_CODE) {
    throw new Error(NO_REPLY_RESPONSE)
  }

  if (Number(envelope?.code) !== PROCEDURE_OK_CODE || !envelope.response) {
    throw new Error(`${UNEXPECTED_RESPONSE} (código ${envelope?.code})`)
  }

  return envelope.response
}

export const useServicesGetCondoDevices = (
  params?: (Pagination & { search?: string }) | Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: condoDevicesData } = {} as { data?: undefined },
    isLoading,
    isValidating
  } = useGetCondoModulockers(
    { limit: 500, offset: 0, ...params },
    { revalidateOnFocus: false, ...options }
  )

  return {
    condoDevicesData,
    loadingCondoDevices: isLoading,
    refreshingCondoDevices: isValidating
  }
}

export const useServicesLegacyDeliveries = () => {
  const { mutate: postProcedure, isLoading: runningProcedure } =
    usePostLegacyDeliveryProcedureService()
  const { mutate: getLookup, isLoading: lookingUp } =
    useGetLegacyDeliveryLookupService()

  const loadLegacyDeliveries = async (
    serialNumber: string
  ): Promise<ILegacyDeliveryRow[]> => {
    const list = unwrap(
      await postProcedure<ILegacyDeliveryListResponse>(
        serialNumber,
        PROCEDURE_LIST
      )
    )

    if (list.items.length === 0) return []

    const lookup = await getLookup(
      list.legacySerialNumber,
      legacyIdsParam(list.items)
    )

    return mergeLegacyDeliveries(list.items, lookup ?? [])
  }

  const importLegacyDeliveries = async (
    serialNumber: string,
    payload: ILegacyDeliveryImportPayload
  ) =>
    unwrap(
      await postProcedure<ILegacyDeliveryImportResponse>(
        serialNumber,
        PROCEDURE_IMPORT,
        payload
      )
    )

  const undoLegacyDeliveries = async (serialNumber: string) =>
    unwrap(
      await postProcedure<ILegacyDeliveryUndoRedoResponse>(
        serialNumber,
        PROCEDURE_UNDO
      )
    )

  const redoLegacyDeliveries = async (serialNumber: string) =>
    unwrap(
      await postProcedure<ILegacyDeliveryUndoRedoResponse>(
        serialNumber,
        PROCEDURE_REDO
      )
    )

  return {
    loadLegacyDeliveries,
    importLegacyDeliveries,
    undoLegacyDeliveries,
    redoLegacyDeliveries,
    runningProcedure,
    lookingUp
  }
}
