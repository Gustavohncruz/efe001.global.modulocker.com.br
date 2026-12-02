import { useMutate } from '@/hooks/useHttpRequest'
import type { IProcedureCommand } from '@/pages/condominiums/commands/types'
import type {
  ILegacyDeliveryLookupResponse,
  IMqttProcedureEnvelope
} from '@/pages/migrations/types'

const PROCEDURE_TIMEOUT_MS = 45000

const LEGACY_LOOKUP_PATH = '/delivery/legacy-lookup'

export const usePostLegacyDeliveryProcedureService = () => {
  const { mutate, isLoading, ...rest } = useMutate('/mqtt/procedure', 'POST')

  const postProcedure = async <T>(
    serialNumber: string,
    procedure: string,
    body: object = {}
  ) => {
    const data: IProcedureCommand = { serialNumber, procedure, body }

    return (await mutate({ data, timeout: PROCEDURE_TIMEOUT_MS })) as IMqttProcedureEnvelope<T>
  }

  return { mutate: postProcedure, isLoading, ...rest }
}

export const useGetLegacyDeliveryLookupService = () => {
  const { mutate, isLoading, ...rest } = useMutate(LEGACY_LOOKUP_PATH, 'GET')

  const getLookup = async (serialNumber: string, legacyIds: string) =>
    (await mutate({
      params: { serialNumber, legacyIds }
    })) as ILegacyDeliveryLookupResponse

  return { mutate: getLookup, isLoading, ...rest }
}
