import { useInfiniteList } from '@/hooks/useInfiniteList'
import { useNewCurrAccount } from '@/services/authentication'
import {
  useDeleteProfileService,
  useFetchAllResourcesService,
  useGetProfilesWithResourcesService,
  useGetProfileWithResourcesService,
  usePatchProfileStateService,
  usePostProfileService,
  usePutProfileResourcesService,
  usePutProfileService
} from '@/services/profiles'
import { useLoginStore } from '@/store'
import { deconverter } from '@/helpers/crypto'
import type { AccountType } from '@/types/common'
import type { IProfileFormValues, SaveProfileResult } from '../../types'
import { toProfilePayload } from '../transformers'

export const useServicesProfilesWithResources = () => {
  const { data, mutate, isLoading, isValidating } =
    useGetProfilesWithResourcesService({ keepPreviousData: true })

  return {
    profilesData: data ?? [],
    getProfiles: mutate,
    loadingProfiles: isLoading,
    refreshingProfiles: isValidating
  }
}

export const useServicesProfileActions = () => {
  const { mutate: patchProfileState } = usePatchProfileStateService()
  const { mutate: deleteProfile } = useDeleteProfileService()

  return { patchProfileState, deleteProfile }
}

const useRefreshCurrAccount = () => {
  const { currentAccount, user } = useLoginStore()
  const { mutate: newCurrAccount } = useNewCurrAccount()

  return async (accountType: AccountType) => {
    if (!currentAccount || accountType !== currentAccount.type) return

    await newCurrAccount({
      id: deconverter(currentAccount.id),
      type: accountType,
      userId: user?.id ?? ''
    })
  }
}

export const useServicesProfileForm = (profileId?: string) => {
  const { data: profile, isLoading: loadingProfile } =
    useGetProfileWithResourcesService(profileId)
  const { mutate: fetchResources } = useFetchAllResourcesService()
  const resourcesList = useInfiniteList(fetchResources)

  const { mutate: postProfile } = usePostProfileService()
  const { mutate: putProfile } = usePutProfileService()
  const { mutate: putProfileResources } = usePutProfileResourcesService()
  const refreshCurrAccount = useRefreshCurrAccount()

  /**
   * @param values dados básicos e resources marcados
   * @returns `pending` quando o perfil foi criado mas os resources não foram salvos; traz o id do criado, quando o backend o devolveu, e o erro da gravação dos resources
   */
  const saveProfile = async (
    values: IProfileFormValues
  ): Promise<SaveProfileResult> => {
    const basic = toProfilePayload(values)

    if (profileId) {
      await putProfile({ ...basic, id: profileId })
      await putProfileResources(profileId, values.resources)
      await refreshCurrAccount(basic.accountType)
      return { status: 'saved' }
    }

    const created = await postProfile(basic)
    if (!created?.id) return { status: 'pending' }

    try {
      await putProfileResources(created.id, values.resources)
      return { status: 'saved' }
    } catch (error) {
      return { status: 'pending', profileId: created.id, error }
    }
  }

  return {
    profile,
    loadingProfile: !!profileId && loadingProfile,
    resources: resourcesList.items,
    loadingResources: resourcesList.loading,
    resourcesPaging: {
      hasMore: resourcesList.hasMore,
      loadingMore: resourcesList.loadingMore,
      onLoadMore: resourcesList.loadMore
    },
    saveProfile
  }
}
