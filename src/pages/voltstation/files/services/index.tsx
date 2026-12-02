/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useDeleteVoltsFileService,
  useGetVoltsFilesService,
  useGetVoltsOwnersService,
  usePostVoltsFileUploadService,
  usePutVoltsFileDescriptionService
} from '@/services/voltstation'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useServicesGetVoltsFiles = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: filesData, info: filesInfo } = {} as any,
    mutate: getVoltsFiles,
    isLoading,
    isValidating
  } = useGetVoltsFilesService(params, options)

  return {
    filesData,
    filesInfo,
    getVoltsFiles,
    loadingFiles: isLoading,
    refreshingFiles: isValidating
  }
}

export const useServicesGetVoltsOwnersList = () => {
  const {
    data: { data: ownersData } = {} as any,
    isLoading,
    isValidating
  } = useGetVoltsOwnersService(undefined)

  return {
    ownersData,
    loadingOwners: isLoading || isValidating
  }
}

export const useServicesVoltsFilesActions = () => {
  const { mutate: postFileUpload, isLoading: loadingUpload } =
    usePostVoltsFileUploadService()

  const { mutate: putFileDescription, isLoading: loadingEdit } =
    usePutVoltsFileDescriptionService()

  const { mutate: deleteFile, isLoading: loadingDelete } =
    useDeleteVoltsFileService()

  return {
    postFileUpload,
    loadingUpload,
    putFileDescription,
    loadingEdit,
    deleteFile,
    loadingDelete
  }
}
