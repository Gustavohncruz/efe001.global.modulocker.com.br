import {
  useDownloadManufacturingToolService,
  useGetManufacturingToolsLatestService,
  usePostManufacturingToolService
} from '@/services/manufacturing'
import type { CustomSWRConfiguration } from '@/types/common'

export const useServicesGetTools = (options?: CustomSWRConfiguration) => {
  const {
    data: toolsData,
    mutate: getTools,
    isLoading,
    isValidating
  } = useGetManufacturingToolsLatestService(options)

  return {
    toolsData,
    getTools,
    isLoading,
    isValidating
  }
}

export const useServicesToolActions = () => {
  const { mutate: postTool, isLoading: uploadingTool } =
    usePostManufacturingToolService()
  const { mutate: downloadTool, isLoading: downloadingTool } =
    useDownloadManufacturingToolService()

  return {
    postTool,
    uploadingTool,
    downloadTool,
    downloadingTool
  }
}
