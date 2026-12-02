/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import {
  useExportMlswRentsService,
  useGetMlswOptionsService,
  useGetMlswRentDetailService,
  useGetMlswRentFiltersService,
  useGetVenueOptionsService,
  useSearchMlswRentsService
} from '@/services/mlsw'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'
import type { IMlsw, IMlswRentRow, IMlswVenueRow } from '../../types'

export const useServicesSearchRents = (
  params: (Pagination & { search?: string }) | any
) => {
  const {
    data,
    mutate: searchRents,
    isLoading
  } = useSearchMlswRentsService(params)

  const { data: rentsData, info: rentsInfo } = data ?? ({} as any)

  return {
    rentsData,
    rentsInfo,
    searchRents,
    /** Primeira busca: ainda não há lista na tela, então vale o skeleton. */
    loadingRents: isLoading && !data,
    refreshingRents: isLoading
  }
}

export const useServicesRentDetail = (
  rentId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data: rentDetail, isLoading: loadingDetail } =
    useGetMlswRentDetailService(rentId, options)

  return { rentDetail, loadingDetail }
}

export const useServicesRentFilters = () => {
  const { data: descriptor, isLoading: loadingDescriptor } =
    useGetMlswRentFiltersService()

  return { descriptor, loadingDescriptor }
}

/**
 * Os cadastros que dão nome ao que a reserva guarda como id.
 *
 * Carregados uma vez para a página inteira: resolver equipamento e local linha
 * a linha custaria uma junção por reserva numa listagem paginada.
 */
export const useServicesRentReferences = () => {
  const { data: { data: devices } = {} } = useGetMlswOptionsService()
  const { data: { data: venues } = {} } = useGetVenueOptionsService()

  const deviceNames = useMemo(() => {
    const map = new Map<string, string>()

    ;((devices ?? []) as IMlsw[]).forEach((device) => {
      if (device.description) map.set(device.serialNumber, device.description)
    })

    return map
  }, [devices])

  const venueNames = useMemo(() => {
    const map = new Map<string, string>()

    ;((venues ?? []) as IMlswVenueRow[]).forEach((venue) =>
      map.set(venue.id, venue.name)
    )

    return map
  }, [venues])

  const withNames = (rents?: IMlswRentRow[]): IMlswRentRow[] =>
    (rents ?? []).map((rent) => ({
      ...rent,
      venueName: rent.venueId ? venueNames.get(rent.venueId) : undefined,
      deviceName: deviceNames.get(rent.mlswSn)
    }))

  return {
    devices: (devices ?? []) as IMlsw[],
    venues: (venues ?? []) as IMlswVenueRow[],
    withNames
  }
}

export const useServicesExportRents = () => {
  const { mutate: exportRents, isLoading: loadingExport } =
    useExportMlswRentsService()

  return { exportRents, loadingExport }
}
