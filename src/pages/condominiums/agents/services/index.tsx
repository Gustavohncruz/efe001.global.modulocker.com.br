/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import {
  useDeleteAgents,
  useGetAgentById,
  useGetAgentProfiles,
  useGetAgents,
  useGetTermsOfUse,
  usePostAgent,
  usePostAgentActivate,
  usePostAgentAdmin,
  usePostAgentHandler,
  usePostChangeAdmin,
  usePostCondoManagerFinish,
  usePostCondoPhone,
  usePutAgent,
} from '@/services/condominiums'
import type { IChangeAdmin } from '../../types'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useGetAgentsService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration,
  condoId?: string
) => {
  const {
    data: { data: agentsData, info: agentsInfo } = {} as any,
    mutate: getAgents,
    isLoading,
    isValidating,
  } = useGetAgents(params, options, condoId)

  return {
    agentsData,
    agentsInfo,
    getAgents,
    loadingAgents: isLoading,
    refreshingAgents: isValidating,
  }
}

export const useAgentsActions = () => {
  const { mutate: postAgentHandler, isLoading: loadingHandler } =
    usePostAgentHandler()

  const { mutate: deleteAgent, isLoading: loadingDelete } = useDeleteAgents()

  const { mutate: postAgentActivate, isLoading: loadingActivate } =
    usePostAgentActivate()

  return {
    postAgentHandler,
    loadingHandler,
    deleteAgent,
    loadingDelete,
    postAgentActivate,
    loadingActivate,
  }
}

export const useGetAgentByIdService = (id?: string) => {
  const { data: { data: agentList } = {} as any, isLoading } =
    useGetAgentById(id)

  return {
    agent: agentList?.[0],
    loadingAgent: isLoading,
  }
}

export const useAgentProfileOptions = () => {
  const { data: { data: profiles } = {} as any, isLoading } =
    useGetAgentProfiles()

  const profileOptions = useMemo(
    () =>
      (profiles ?? [])
        .map((profile: { id: string; profile: string }) => ({
          value: profile.id,
          label: profile.profile,
        }))
        .sort((a: { label: string }, b: { label: string }) =>
          a.label.localeCompare(b.label)
        ),
    [profiles]
  )

  return { profileOptions, loadingProfiles: isLoading }
}

export const useAgentForm = () => {
  const { mutate: postAgent, isLoading: loadingPost } = usePostAgent()
  const { mutate: putAgent, isLoading: loadingPut } = usePutAgent()

  return {
    postAgent,
    putAgent,
    loadingForm: loadingPost || loadingPut,
  }
}

export const useInviteAdminForm = () => {
  const { mutate: postAgentAdmin, isLoading: loadingForm } = usePostAgentAdmin()

  return { postAgentAdmin, loadingForm }
}

export const useGetTerms = () => {
  const { data: termsOfUse, isLoading } = useGetTermsOfUse()

  return { termsOfUse, loadingTerms: isLoading }
}

export const useConfirmInvite = () => {
  const { mutate: confirmInvite, isLoading: loadingConfirm } =
    usePostCondoManagerFinish()

  return { confirmInvite, loadingConfirm }
}

export const useCondoPhoneForm = () => {
  const { mutate: postCondoPhone, isLoading: loadingForm } = usePostCondoPhone()

  return { postCondoPhone, loadingForm }
}

export const useChangeAdmin = () => {
  const { mutate: postChangeAdmin, isLoading: loadingChangeAdmin } =
    usePostChangeAdmin()

  return {
    changeAdmin: (payload: IChangeAdmin) => postChangeAdmin(payload),
    loadingChangeAdmin,
  }
}
