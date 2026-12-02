import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IProfileBasicPayload,
  IProfilesResponse,
  IProfileWithResources
} from '@/pages/profiles/types'
import type { CustomSWRConfiguration } from '@/types/common'
import { skipConflictToast } from './to-conflict-message'

const BASE = '/profile-resources'

export const useGetProfilesWithResourcesService = (
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet({ url: BASE }, undefined, options)

  return { data: data as IProfileWithResources[] | undefined, ...rest }
}

export const useGetProfileWithResourcesService = (
  profileId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet({ url: `${BASE}/${profileId}` }, undefined, {
    ...options,
    enabled: !!profileId && (options?.enabled ?? true)
  })

  return { data: data as IProfileWithResources | undefined, ...rest }
}

export const usePutProfileResourcesService = () => {
  const { mutate, ...rest } = useMutate(
    BASE,
    'PUT',
    undefined,
    skipConflictToast
  )

  const putProfileResources = async (profileId: string, resources: string[]) =>
    (await mutate({
      url: `${BASE}/${profileId}`,
      data: { resources }
    })) as IProfileWithResources

  return { mutate: putProfileResources, ...rest }
}

export const usePatchProfileStateService = () => {
  const { mutate, ...rest } = useMutate(
    BASE,
    'PATCH',
    undefined,
    skipConflictToast
  )

  const patchState = async (profileId: string, active: boolean) =>
    (await mutate({
      url: `${BASE}/${profileId}/state`,
      data: { active }
    })) as IProfileWithResources

  return { mutate: patchState, ...rest }
}

export const usePostProfileService = () => {
  const { mutate, ...rest } = useMutate(
    '/profiles',
    'POST',
    undefined,
    skipConflictToast
  )

  const postProfile = async (data: IProfileBasicPayload) =>
    (await mutate({ data, timeout: 60000 })) as IProfilesResponse | undefined

  return { mutate: postProfile, ...rest }
}

export const usePutProfileService = () => {
  const { mutate, ...rest } = useMutate(
    '/profiles',
    'PUT',
    undefined,
    skipConflictToast
  )

  const putProfile = async (data: IProfileBasicPayload) =>
    await mutate({ data, timeout: 60000 })

  return { mutate: putProfile, ...rest }
}

export const useDeleteProfileService = () => {
  const { mutate, ...rest } = useMutate(
    '/profiles',
    'DELETE',
    undefined,
    skipConflictToast
  )

  const deleteProfile = async (profileId: string) =>
    await mutate({ data: { profiles: [profileId] } })

  return { mutate: deleteProfile, ...rest }
}
