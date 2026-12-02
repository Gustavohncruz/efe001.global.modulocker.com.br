/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useDownloadArtifactService,
  useGetArtifactService,
  useGetArtifactsService
} from '@/services/manufacturing'
import type { CustomSWRConfiguration, Pagination } from '@/types/common'

export const useServicesGetArtifacts = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const {
    data: { data: artifactsData, info: artifactsInfo } = {} as any,
    mutate: getArtifacts,
    isLoading,
    isValidating
  } = useGetArtifactsService(params, options)

  return {
    artifactsData,
    artifactsInfo,
    getArtifacts,
    isLoading,
    isValidating
  }
}

export const useServicesGetArtifact = (
  id?: string,
  options?: CustomSWRConfiguration
) => {
  const {
    data: artifact,
    mutate: getArtifact,
    isLoading,
    isValidating
  } = useGetArtifactService(id, options)

  return {
    artifact,
    getArtifact,
    loadingArtifact: isLoading || isValidating
  }
}

export const useServicesDownloadArtifact = () => {
  const { mutate: downloadArtifact, isLoading: downloadingArtifact } =
    useDownloadArtifactService()

  return {
    downloadArtifact,
    downloadingArtifact
  }
}
