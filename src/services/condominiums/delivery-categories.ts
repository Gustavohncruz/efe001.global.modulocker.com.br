import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  ICategoryHistoryEntry,
  ICondoPolicy,
  IDeliveryCategories,
  IDeliveryCategoryItem,
  IModulockerInstallation,
  IPolicyRules,
  IPreRegisterUnits,
  LifeState
} from '@/pages/condominiums/types'
import type { CustomSWRConfiguration } from '@/types/common'

const CATEGORIES_URL = '/delivery-categories'
const CONDO_POLICIES_URL = '/condo-policies'

const unwrap = <T>(result: unknown, fallback: T): T =>
  result && typeof result === 'object' && 'data' in result
    ? ((result as { data: T }).data ?? fallback)
    : fallback

/**
 * @param at data ISO; com ela, a estrutura como estava naquele momento
 */
export const useGetDeliveryCategoriesService = (
  condoId?: string,
  at?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${CATEGORIES_URL}/${condoId}`, params: at ? { at } : undefined },
    undefined,
    { enabled: !!condoId, ...options }
  )

  return { data: unwrap<IDeliveryCategories | undefined>(data, undefined), ...rest }
}

export const usePutDeliveryCategoriesService = () => {
  const { mutate, ...rest } = useMutate(CATEGORIES_URL, 'PUT')

  const putDeliveryCategories = async (
    condoId: string,
    categories: IDeliveryCategoryItem[],
    modulockers: IModulockerInstallation[] = []
  ) =>
    unwrap<IDeliveryCategories | undefined>(
      await mutate({ url: `${CATEGORIES_URL}/${condoId}`, data: { categories, modulockers } }),
      undefined
    )

  return { mutate: putDeliveryCategories, ...rest }
}

export const useChangeUnitsStateService = () => {
  const { mutate, ...rest } = useMutate(CATEGORIES_URL, 'PATCH')

  const changeUnitsState = async (
    condoId: string,
    data: { kindValueIds: string[]; state: LifeState; reason: string }
  ) => await mutate({ url: `${CATEGORIES_URL}/${condoId}/units/state`, data })

  return { mutate: changeUnitsState, ...rest }
}

export const usePreRegisterUnitsService = () => {
  const { mutate, ...rest } = useMutate(CATEGORIES_URL, 'POST')

  const preRegisterUnits = async (condoId: string, data: IPreRegisterUnits) =>
    unwrap<{ created: number } | undefined>(
      await mutate({ url: `${CATEGORIES_URL}/${condoId}/units`, data }),
      undefined
    )

  return { mutate: preRegisterUnits, ...rest }
}

export const useGetCategoryHistoryService = (
  condoId?: string,
  categoryId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${CATEGORIES_URL}/${condoId}/history/${categoryId}` },
    undefined,
    { enabled: !!condoId && !!categoryId, ...options }
  )

  return { data: unwrap<ICategoryHistoryEntry[]>(data, []), ...rest }
}

export const useGetCondoPoliciesService = (condoId?: string, options?: CustomSWRConfiguration) => {
  const { data, ...rest } = useGet(
    { url: `${CONDO_POLICIES_URL}/${condoId}` },
    undefined,
    { enabled: !!condoId, ...options }
  )

  return { data: unwrap<ICondoPolicy[]>(data, []), ...rest }
}

export const useCreateCondoPolicyService = () => {
  const { mutate, ...rest } = useMutate(CONDO_POLICIES_URL, 'POST')

  const createCondoPolicy = async (condoId: string, data: { name: string; rules: IPolicyRules }) =>
    unwrap<ICondoPolicy | undefined>(
      await mutate({ url: `${CONDO_POLICIES_URL}/${condoId}`, data }),
      undefined
    )

  return { mutate: createCondoPolicy, ...rest }
}

export const useUpdateCondoPolicyService = () => {
  const { mutate, ...rest } = useMutate(CONDO_POLICIES_URL, 'PATCH')

  const updateCondoPolicy = async (
    condoId: string,
    policyId: string,
    data: { name?: string; state?: LifeState; rules?: IPolicyRules }
  ) =>
    unwrap<ICondoPolicy | undefined>(
      await mutate({ url: `${CONDO_POLICIES_URL}/${condoId}/${policyId}`, data }),
      undefined
    )

  return { mutate: updateCondoPolicy, ...rest }
}
