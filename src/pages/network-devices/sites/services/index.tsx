import {
  useCreateSiteService,
  useGetSitesService,
  useRemoveSiteService,
  useUpdateSiteService
} from '@/services/network-devices'

export const useServicesSites = () => {
  const { data, isLoading, mutate, isValidating } = useGetSitesService()

  return {
    sites: data ?? [],
    isLoading,
    isValidating,
    refetchSites: () => mutate()
  }
}

export const useServicesSaveSite = (siteId?: string) => {
  const { mutate: create, isLoading: creating } = useCreateSiteService()
  const { mutate: update, isLoading: updating } = useUpdateSiteService(siteId)

  return {
    saveSite: siteId ? update : create,
    savingSite: creating || updating
  }
}

export const useServicesRemoveSite = (siteId?: string) => {
  const { mutate: removeSite, isLoading: removingSite } =
    useRemoveSiteService(siteId)

  return { removeSite, removingSite }
}
