import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type { IInstallationSite } from '@/pages/network-devices/types'
import type { CustomSWRConfiguration } from '@/types/common'

const BASE = '/network-device/site'

/** Os locais, cada um com quantos modens tem. */
export const useGetSitesService = (options?: CustomSWRConfiguration) => {
  const { data, ...rest } = useGet({ url: BASE, ...options })

  return { data: data as IInstallationSite[], ...rest }
}

export const useCreateSiteService = () => useMutate(BASE, 'POST')

export const useUpdateSiteService = (siteId?: string) =>
  useMutate(`${BASE}/${siteId}`, 'PUT')

export const useRemoveSiteService = (siteId?: string) =>
  useMutate(`${BASE}/${siteId}`, 'DELETE')
