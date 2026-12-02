import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  ResidentOutboxFailedPage,
  RetriggerResult
} from '@/pages/dashboard/types'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const RESIDENT_OUTBOX_URL = '/stats/park/resident-outbox-failed'

export const useGetResidentOutboxFailedService = (
  params: Pagination,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: RESIDENT_OUTBOX_URL, params },
    undefined,
    options
  )

  return { data: data as ResidentOutboxFailedPage | undefined, ...rest }
}

export const usePostResidentOutboxRetriggerService = () => {
  const { mutate, ...rest } = useMutate(
    `${RESIDENT_OUTBOX_URL}/retrigger`,
    'POST'
  )

  const retrigger = async (ids: string[]) =>
    (await mutate({ data: { ids } })) as RetriggerResult[]

  return { mutate: retrigger, ...rest }
}

export const usePostResidentOutboxCancelService = () => {
  const { mutate, ...rest } = useMutate(`${RESIDENT_OUTBOX_URL}/cancel`, 'POST')

  const cancelar = async (ids: string[]) =>
    (await mutate({ data: { ids } })) as RetriggerResult[]

  return { mutate: cancelar, ...rest }
}
