import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  DeliveryInboxExhaustedPage,
  DeliveryInboxSummary,
  RetriggerResult
} from '@/pages/dashboard/types'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const DELIVERY_INBOX_URL = '/stats/park/delivery-inbox-exhausted'
const SUMMARY_URL = '/stats/park/delivery-inbox-summary'

export const useGetDeliveryInboxExhaustedService = (
  params: Pagination,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: DELIVERY_INBOX_URL, params },
    undefined,
    options
  )

  return { data: data as DeliveryInboxExhaustedPage | undefined, ...rest }
}

export const usePostDeliveryInboxRetriggerService = () => {
  const { mutate, ...rest } = useMutate(
    `${DELIVERY_INBOX_URL}/retrigger`,
    'POST'
  )

  const retrigger = async (ids: string[]) =>
    (await mutate({ data: { ids } })) as RetriggerResult[]

  return { mutate: retrigger, ...rest }
}

export const usePostDeliveryInboxEncerrarService = () => {
  const { mutate, ...rest } = useMutate(`${DELIVERY_INBOX_URL}/discard`, 'POST')

  const encerrar = async (ids: string[]) =>
    (await mutate({ data: { ids } })) as RetriggerResult[]

  return { mutate: encerrar, ...rest }
}

export const useGetDeliveryInboxSummaryService = (
  days = 7,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: SUMMARY_URL, params: { days } },
    undefined,
    options
  )

  return { data: data as DeliveryInboxSummary | undefined, ...rest }
}
