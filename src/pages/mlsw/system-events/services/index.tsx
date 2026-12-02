/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import {
  useGetMlswOptionsService,
  useGetMlswSystemEventFiltersService,
  useSearchMlswSystemEventsService
} from '@/services/mlsw'
import type { Pagination } from '@/types/common'
import type { IMlsw } from '../../types'

export const useServicesSearchSystemEvents = (
  params: (Pagination & { search?: string }) | any
) => {
  const {
    data,
    mutate: searchSystemEvents,
    isLoading
  } = useSearchMlswSystemEventsService(params)

  const { data: eventsData, info: eventsInfo } = data ?? ({} as any)

  return {
    eventsData,
    eventsInfo,
    searchSystemEvents,
    /** Primeira busca: ainda não há lista na tela, então vale o skeleton. */
    loadingEvents: isLoading && !data,
    refreshingEvents: isLoading
  }
}

export const useServicesSystemEventFilters = () => {
  const { data: descriptor, isLoading: loadingDescriptor } =
    useGetMlswSystemEventFiltersService()

  const { data: { data: devices } = {} } = useGetMlswOptionsService()

  /** O nome do cadastro é o que o operador reconhece; o serial é o que chega. */
  const deviceNames = useMemo(() => {
    const map = new Map<string, string>()

    ;((devices ?? []) as IMlsw[]).forEach((device) => {
      if (device.description) map.set(device.serialNumber, device.description)
    })

    return map
  }, [devices])

  const humanizeEvent = useMemo(
    () =>
      descriptor?.filters?.find((filter) => filter.attribute === 'event')
        ?.humanize ?? {},
    [descriptor]
  )

  return {
    descriptor,
    devices: (devices ?? []) as IMlsw[],
    deviceNames,
    humanizeEvent,
    loadingDescriptor
  }
}
