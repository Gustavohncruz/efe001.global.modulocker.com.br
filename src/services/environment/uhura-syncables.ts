import { useGet } from '@/hooks/useHttpRequest'
import type { UhuraSyncablesOverview } from '@/pages/environment/types'
import type { CustomSWRConfiguration } from '@/types/common'

const BASE = '/uhura/syncables'

export const useGetUhuraSyncablesService = (
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet({ url: BASE }, undefined, options)
  return { data: data as UhuraSyncablesOverview | undefined, ...rest }
}
