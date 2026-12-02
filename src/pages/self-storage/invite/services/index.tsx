import {
  usePostInviteManagerService,
  usePostInviteOwnerService
} from '@/services/self-storage'

export const useServicesInviteActions = () => {
  const { mutate: postInviteOwner, isLoading: loadingOwner } =
    usePostInviteOwnerService()

  const { mutate: postInviteManager, isLoading: loadingManager } =
    usePostInviteManagerService()

  return {
    postInviteOwner,
    loadingOwner,
    postInviteManager,
    loadingManager
  }
}
