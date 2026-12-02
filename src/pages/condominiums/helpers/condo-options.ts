import { useMemo } from 'react'
import type { SelectSheetOption } from '@/components/common'
import { useGetCondominiums } from '@/services/condominiums'
import type { CustomSWRConfiguration } from '@/types/common'
import type { ICondominiumResponse, ResidentPlatform } from '../types'
import { formatCondominiumAddress } from './condominium-address'
import {
  getCondoPlatform,
  getResidentEnrollMode,
  type ResidentEnrollMode
} from './condo-platform'

const ALL_CONDOS_PARAMS = { limit: 9999, offset: 0, 'order[asc]': 'name' }

export const useServicesCondoList = (options?: CustomSWRConfiguration) => {
  const { data, isLoading, isValidating, mutate } = useGetCondominiums(
    ALL_CONDOS_PARAMS,
    options
  )

  const condos = useMemo(() => data?.data ?? [], [data])

  return {
    condos,
    getCondos: mutate,
    loadingCondos: isLoading,
    refreshingCondos: isValidating
  }
}

const acceptsEnrollMode =
  (modes?: ResidentEnrollMode[]) => (condo: ICondominiumResponse) =>
    !modes || modes.includes(getResidentEnrollMode(condo))

/**
 * @param enrollModes só os condomínios nesses modos (constante de módulo: entra na dependência do memo)
 */
export const useServicesCondoOptions = (
  options?: CustomSWRConfiguration,
  enrollModes?: ResidentEnrollMode[]
) => {
  const { condos, loadingCondos } = useServicesCondoList(options)

  const condoOptions = useMemo<SelectSheetOption[]>(
    () =>
      condos.filter(acceptsEnrollMode(enrollModes)).map((condo) => ({
        value: condo.id,
        title: condo.name,
        subtitle: formatCondominiumAddress(condo)
      })),
    [condos, enrollModes]
  )

  return { condoOptions, loadingCondos }
}

/**
 * @param enrollModes só os condomínios nesses modos (constante de módulo: entra na dependência do memo)
 */
export const useServicesCondoSelectOptions = (
  platform?: ResidentPlatform,
  options?: CustomSWRConfiguration,
  enrollModes?: ResidentEnrollMode[]
) => {
  const { condos, loadingCondos } = useServicesCondoList(options)

  const condoOptions = useMemo(
    () =>
      condos
        .filter((condo) => !platform || getCondoPlatform(condo) === platform)
        .filter(acceptsEnrollMode(enrollModes))
        .map((condo) => ({
          value: condo.id,
          label: condo.name || condo.description
        })),
    [condos, platform, enrollModes]
  )

  return { condoOptions, loadingCondos }
}
