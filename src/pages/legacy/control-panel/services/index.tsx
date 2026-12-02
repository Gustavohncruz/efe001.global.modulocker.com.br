/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  useGetMlConnState,
  useGetModulockerList,
  useGetStatusCached,
  useGetStatusListHistory,
  usePostNormalizeBox,
  usePostReleaseTransactions,
  usePostResetApp,
  usePostSilenceSiren,
  usePostStatusCached,
} from '@/services/index'

export const useServicesControlPanel = () => {
  const {
    data: statusCached = {},
    mutate: postStatusCached,
    isLoading: loadingStatusCached,
    error: errorCached,
  } = usePostStatusCached()

  const {
    data: statusHistory = {},
    mutate: getStatusHistory,
    isLoading: loadingStatusHistory,
    error: errorStatusHistory,
  } = useGetStatusCached()

  const {
    data: statusListHistory = {},
    mutate: getStatusListHistory,
    isLoading: loadingStatusListHistory,
    error: errorStatusListHistory,
  } = useGetStatusListHistory()

  const { mutate: postResetApp, isLoading: loadingResetApp } = usePostResetApp()

  const { mutate: postSilenceSiren, isLoading: loadingSilenceSiren } =
    usePostSilenceSiren()

  const { mutate: postNormalizeBox, isLoading: loadingNormalizeBox } =
    usePostNormalizeBox()

  const {
    mutate: postReleaseTransactions,
    isLoading: loadingReleaseTransactions,
  } = usePostReleaseTransactions()

  return {
    statusCached,
    postStatusCached,
    loadingStatusCached,
    errorCached,
    statusHistory,
    getStatusHistory,
    loadingStatusHistory,
    errorStatusHistory,
    statusListHistory,
    getStatusListHistory,
    loadingStatusListHistory,
    errorStatusListHistory,
    postResetApp,
    loadingResetApp,
    postSilenceSiren,
    loadingSilenceSiren,
    postNormalizeBox,
    loadingNormalizeBox,
    postReleaseTransactions,
    loadingReleaseTransactions,
  }
}

export const useServicesGetModulockerList = () => {
  const {
    data: { data: modulockerList } = {} as any,
    mutate: getModulockerList,
    isLoading,
    isValidating,
  } = useGetModulockerList()

  return {
    modulockerList,
    getModulockerList,
    loadingModulockerList: isLoading || isValidating,
  }
}

export const useServicesGetConnState = (serialNumber?: string) => {
  const {
    data: { isConnected: connState } = {} as any,
    mutate: getConnState,
    isLoading: loadingConnState,
    isValidating: refreshingConnState,
  } = useGetMlConnState(serialNumber)

  return { connState, getConnState, loadingConnState, refreshingConnState }
}
