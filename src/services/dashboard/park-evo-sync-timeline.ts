import { useGet } from '@/hooks/useHttpRequest'
import type { SyncTimeline, SyncTimelineSource } from '@/pages/dashboard/types'
import type { CustomSWRConfiguration } from '@/types/common'
import { DELIVERY_INBOX_URL } from './park-evo-delivery-inbox'
import { RESIDENT_OUTBOX_URL } from './park-evo-resident-outbox'

const TIMELINE_BASE_URL: Record<SyncTimelineSource, string> = {
  delivery: DELIVERY_INBOX_URL,
  resident: RESIDENT_OUTBOX_URL
}

export const useGetSyncTimelineService = (
  source: SyncTimelineSource,
  id?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${TIMELINE_BASE_URL[source]}/${id}/timeline` },
    undefined,
    { enabled: !!id, ...options }
  )

  return { data: data as SyncTimeline | undefined, ...rest }
}
