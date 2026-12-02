import { useMemo } from 'react'
import {
  useDownloadCrashArtifactService,
  useGetCondoModulockers,
  useGetCrashCollectionService,
  useGetCrashCollectionsService,
  useReanalyzeCrashCollectionService,
  useRequestCrashCollectionService
} from '@/services/condominiums'
import type {
  ICrashCollectionDetail,
  ICrashCollectionListResponse
} from '../../types'
import { POLL_INTERVAL_MS, isInProgress } from '../helpers'

export const useServicesGetCrashDevices = () => {
  const { data, isLoading } = useGetCondoModulockers({
    limit: 9999,
    offset: 0,
    'order[asc]': 'serialNumber'
  })

  return { devicesList: data?.data ?? [], loadingDevices: isLoading }
}

export const useServicesGetCrashCollections = ({
  serialNumber,
  offset,
  limit
}: {
  serialNumber: string
  offset: number
  limit: number
}) => {
  const {
    data,
    mutate: getCollections,
    isLoading,
    isValidating
  } = useGetCrashCollectionsService(
    { serialNumber, offset, limit },
    {
      refreshInterval: (latest?: ICrashCollectionListResponse) =>
        latest?.data?.some(isInProgress) ? POLL_INTERVAL_MS : 0
    }
  )

  const collections = useMemo(() => data?.data ?? [], [data])

  return {
    collections,
    collectionsInfo: data?.info,
    getCollections,
    loadingCollections: isLoading,
    refreshingCollections: isValidating
  }
}

export const useServicesGetCrashCollection = (collectionId: string) => {
  const {
    data,
    mutate: getCollection,
    isLoading,
    isValidating
  } = useGetCrashCollectionService(collectionId, {
    refreshInterval: (latest?: ICrashCollectionDetail) =>
      isInProgress(latest?.collection) ? POLL_INTERVAL_MS : 0
  })

  return {
    collection: data?.collection,
    findings: data?.findings ?? [],
    artifacts: data?.artifacts ?? [],
    getCollection,
    loadingCollection: isLoading,
    refreshingCollection: isValidating
  }
}

export const useServicesRequestCrashCollection = () => {
  const { mutate: requestCollection, isLoading } =
    useRequestCrashCollectionService()

  return { requestCollection, requestingCollection: isLoading }
}

export const useServicesReanalyzeCrashCollection = () => {
  const { mutate: reanalyze, isLoading } = useReanalyzeCrashCollectionService()

  return { reanalyze, reanalyzing: isLoading }
}

export const useServicesDownloadCrashArtifact = () => {
  const { mutate: downloadArtifact, isLoading } =
    useDownloadCrashArtifactService()

  return { downloadArtifact, downloadingArtifact: isLoading }
}
