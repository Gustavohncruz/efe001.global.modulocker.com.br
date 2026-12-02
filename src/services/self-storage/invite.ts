import { useMutate } from '@/hooks/useHttpRequest'
import type { IInviteAccept } from '@/pages/self-storage/types'

/** Aceite do convite de gestor (owner) do Guarda Volumes. */
export const usePostInviteOwnerService = () => {
  const { mutate, ...rest } = useMutate('/gv/owneraccount', 'POST')

  const postInviteOwner = async (data: IInviteAccept) => await mutate({ data })

  return { mutate: postInviteOwner, ...rest }
}

/** Aceite do convite de administrador (manager) do Guarda Volumes. */
export const usePostInviteManagerService = () => {
  const { mutate, ...rest } = useMutate('/gv/admins', 'POST')

  const postInviteManager = async (data: IInviteAccept) =>
    await mutate({ data })

  return { mutate: postInviteManager, ...rest }
}
