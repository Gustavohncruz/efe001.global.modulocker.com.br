/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useCreateVenueService,
  useGetVenueOverviewService,
  useGetVenueSettingsService,
  useSearchMlswVenuesService,
  useTestValidatorService,
  useUpdateVenueService,
  useUpdateVenueSettingsService
} from '@/services/mlsw'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useServicesSearchVenues = (
  params: (Pagination & { search?: string }) | any
) => {
  const {
    data,
    mutate: searchVenues,
    isLoading
  } = useSearchMlswVenuesService(params)

  const { data: venuesData, info: venuesInfo } = data ?? ({} as any)

  return {
    venuesData,
    venuesInfo,
    searchVenues,
    /** Primeira busca: ainda não há lista na tela, então vale o skeleton. */
    loadingVenues: isLoading && !data,
    refreshingVenues: isLoading
  }
}

export const useServicesVenueOverview = (
  venueId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data: overviewData, isLoading: loadingOverview } =
    useGetVenueOverviewService(venueId, options)

  return { overviewData, loadingOverview }
}

export const useServicesVenueForm = (venueId?: string) => {
  const { mutate: createVenue, isLoading: creatingVenue } =
    useCreateVenueService()

  const { mutate: updateVenue, isLoading: updatingVenue } =
    useUpdateVenueService(venueId ?? '')

  return {
    createVenue,
    updateVenue,
    savingVenue: creatingVenue || updatingVenue
  }
}

export const useServicesVenueSettings = (
  venueId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data: settingsData, isLoading: loadingSettings } =
    useGetVenueSettingsService(venueId, options)

  const { mutate: saveSettings, isLoading: savingSettings } =
    useUpdateVenueSettingsService(venueId ?? '')

  const { mutate: testValidator, isLoading: testingValidator } =
    useTestValidatorService()

  return {
    settingsData,
    loadingSettings,
    saveSettings,
    savingSettings,
    testValidator,
    testingValidator
  }
}
