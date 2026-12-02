import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type { CustomSWRConfiguration } from '@/types/common'
import type {
  ICrashCollection,
  ICrashCollectionDetail,
  ICrashCollectionListResponse,
  TCrashApp
} from '@/pages/condominiums/types'

const CRASH_ANALYSIS_URL = '/admin/crash-analysis'

export const useGetCrashCollectionsService = (
  params: { serialNumber: string; offset: number; limit: number },
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: CRASH_ANALYSIS_URL,
      params: {
        'serialNumber[eq]': params.serialNumber,
        'order[desc]': 'createdAt',
        limit: params.limit,
        offset: params.offset
      }
    },
    undefined,
    { enabled: !!params.serialNumber, ...options }
  )

  return { data: data as ICrashCollectionListResponse, ...rest }
}

export const useGetCrashCollectionService = (
  collectionId: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    { url: `${CRASH_ANALYSIS_URL}/${collectionId}` },
    undefined,
    { enabled: !!collectionId, ...options }
  )

  return { data: data as ICrashCollectionDetail, ...rest }
}

export const useRequestCrashCollectionService = () => {
  const { mutate, ...rest } = useMutate(`${CRASH_ANALYSIS_URL}/collect`, 'POST')

  /**
   * @param app `self-storage` para coletar de um self-storage; sem ele o
   * backend assume o condo-evo
   */
  const requestCollection = async (serialNumber: string, app?: TCrashApp) =>
    (await mutate({ data: { serialNumber, app } })) as ICrashCollection

  return { mutate: requestCollection, ...rest }
}

export const useReanalyzeCrashCollectionService = () => {
  const { mutate, ...rest } = useMutate(
    `${CRASH_ANALYSIS_URL}/reanalyze`,
    'POST'
  )

  const reanalyze = async (collectionId: string) =>
    (await mutate({ data: { id: collectionId } })) as ICrashCollection

  return { mutate: reanalyze, ...rest }
}

export const useDownloadCrashArtifactService = () => {
  const { mutate, ...rest } = useMutate(
    `${CRASH_ANALYSIS_URL}/artifact`,
    'POST'
  )

  /**
   * @param fileName nome sugerido do arquivo baixado
   */
  const download = async (artifactId: string, fileName: string) => {
    const response = await mutate({
      responseType: 'blob',
      url: `${CRASH_ANALYSIS_URL}/artifact`,
      data: { id: artifactId }
    })

    const url = URL.createObjectURL(
      new Blob([response], { type: 'text/plain' })
    )
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return { mutate: download, ...rest }
}
