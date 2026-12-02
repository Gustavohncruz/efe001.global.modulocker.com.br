import { useState } from 'react'
import {
  addressPatch,
  boxChanges,
  complementOperations,
  deliveryPatch,
  modulockerPatch,
  ownerPatch,
  useGetLegacyMaintenanceCatalogService,
  useGetLegacyMaintenanceModulockerService,
  useGetLegacyMaintenanceModulockersService,
  useLegacyMaintenanceCommandsService,
  type MaintenanceArea,
  type MaintenanceDraft
} from '@/services/legacy'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'
import type {
  ILegacyMaintenanceCatalogItem,
  ILegacyMaintenanceTemplate
} from '../../types'
import { useMutate } from '@/hooks/useHttpRequest'

export interface MaintenanceCatalogs {
  cities?: ILegacyMaintenanceCatalogItem[]
  integrators?: ILegacyMaintenanceCatalogItem[]
  statuses?: ILegacyMaintenanceCatalogItem[]
  protobuffers?: ILegacyMaintenanceCatalogItem[]
  complementTypes?: ILegacyMaintenanceCatalogItem[]
  templates?: ILegacyMaintenanceTemplate[]
  boxParameters?: ILegacyMaintenanceCatalogItem[]
  deliverers?: ILegacyMaintenanceCatalogItem[]
  regularDeliveryModes?: ILegacyMaintenanceCatalogItem[]
}

export interface MaintenanceSaveFailure {
  area: MaintenanceArea
  message: string
}

export interface NormalizeBoxesPayload {
  boxes?: number[]
}

export interface NormalizeBoxesResponse {
  idMcm: number
  normalizedBoxes: number[]
  closedTransactions: number[]
}

export const useServicesGetMaintenanceModulockers = (
  params: Pagination & Record<string, unknown>,
  options?: CustomSWRConfiguration
) => {
  const {
    data,
    mutate: getModulockers,
    isLoading,
    isValidating
  } = useGetLegacyMaintenanceModulockersService(params, {
    keepPreviousData: true,
    ...options
  })

  return {
    modulockersData: data?.data,
    modulockersInfo: data?.info,
    getModulockers,
    loadingModulockers: isLoading,
    refreshingModulockers: isValidating
  }
}

export const useServicesGetMaintenanceModulocker = (
  id?: string,
  options?: CustomSWRConfiguration
) => {
  const {
    data,
    mutate: getModulocker,
    isLoading,
    isValidating
  } = useGetLegacyMaintenanceModulockerService(id, options)

  return {
    modulockerData: data,
    getModulocker,
    loadingModulocker: isLoading,
    refreshingModulocker: isValidating
  }
}

export const useServicesMaintenanceCatalogs = (): MaintenanceCatalogs => ({
  cities: useGetLegacyMaintenanceCatalogService('cities').data,
  integrators: useGetLegacyMaintenanceCatalogService('integrators').data,
  statuses: useGetLegacyMaintenanceCatalogService('statuses').data,
  protobuffers: useGetLegacyMaintenanceCatalogService('protobuffers').data,
  complementTypes:
    useGetLegacyMaintenanceCatalogService('complement-types').data,
  templates:
    useGetLegacyMaintenanceCatalogService<ILegacyMaintenanceTemplate>(
      'templates'
    ).data,
  boxParameters: useGetLegacyMaintenanceCatalogService('box-parameters').data,
  deliverers: useGetLegacyMaintenanceCatalogService('deliverers').data,
  regularDeliveryModes: useGetLegacyMaintenanceCatalogService(
    'regular-delivery-modes'
  ).data
})

const errorMessage = (error: unknown) => {
  const message = (error as { response?: { data?: { message?: unknown } } })
    ?.response?.data?.message
  if (Array.isArray(message)) return message.join('\n')
  if (typeof message === 'string') return message
  return 'Não foi possível gravar.'
}

export const useServicesSaveMaintenance = (id?: string) => {
  const commands = useLegacyMaintenanceCommandsService(id)
  const [savingMaintenance, setSavingMaintenance] = useState(false)

  /**
   * @param base a ficha como veio do banco
   * @param draft os valores do formulário
   * @returns as áreas que falharam, na ordem em que foram gravadas
   */
  const saveMaintenance = async (
    base: MaintenanceDraft,
    draft: MaintenanceDraft
  ) => {
    const failed: MaintenanceSaveFailure[] = []
    const run = async (
      area: MaintenanceArea,
      steps: (() => Promise<unknown>)[]
    ) => {
      try {
        for (const step of steps) await step()
      } catch (error) {
        failed.push({ area, message: errorMessage(error) })
      }
    }

    setSavingMaintenance(true)
    try {
      const owner = ownerPatch(base, draft)
      if (owner) await run('owner', [() => commands.updateOwner(owner)])

      const address = addressPatch(base, draft)
      if (address) await run('address', [() => commands.updateAddress(address)])

      const modulocker = modulockerPatch(base, draft)
      if (modulocker)
        await run('modulocker', [() => commands.updateModulocker(modulocker)])

      const delivery = deliveryPatch(base, draft)
      if (delivery)
        await run('delivery', [() => commands.updateDeliverySettings(delivery)])

      const complements = complementOperations(base, draft)
      await run('complements', [
        ...complements.removed.map(
          (typeId) => () => commands.deleteComplementType(typeId)
        ),
        ...complements.added.map(
          (item) => () => commands.addComplementType(item.typeId)
        ),
        ...(complements.order
          ? [
              () =>
                commands.reorderComplementTypes(complements.order as number[])
            ]
          : [])
      ])

      const boxes = boxChanges(base, draft)
      if (boxes.length) await run('boxes', [() => commands.updateBoxes(boxes)])
    } finally {
      setSavingMaintenance(false)
    }

    return failed
  }

  return { saveMaintenance, savingMaintenance }
}

export const usePostNormalizeBoxes = () => {
  const { mutate, ...rest } = useMutate('/legacy-delivery', 'POST')

  const postNormalizeBoxes = async (
    snmcm: string,
    data?: NormalizeBoxesPayload
  ) =>
    (await mutate({
      url: `/legacy-delivery/action/mcm/${snmcm}/normalize-box`,
      data: data ?? {}
    })) as NormalizeBoxesResponse

  return { mutate: postNormalizeBoxes, ...rest }
}
