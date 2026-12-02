/* eslint-disable @typescript-eslint/no-explicit-any */

import { useGet, useMutate } from '@/hooks/useHttpRequest'
import { ArtifactKind, type IArtifact } from '@/pages/manufacturing/types'
import type {
  CustomSWRConfiguration,
  Pagination,
  PaginationInfo
} from '@/types/common'

const BASE = '/artifacts'

const DEFAULT_ARTIFACTS_ORDER_KEY = 'order[desc]'
const DEFAULT_ARTIFACTS_ORDER_ATTRIBUTE = 'idx'

/**
 * @param params filtros ativos da listagem; sem chave `order[...]`, a lista vem
 * ordenada por `idx` decrescente
 */
export const useGetArtifactsService = (
  params: (Pagination & { search?: string }) | any,
  options?: CustomSWRConfiguration
) => {
  const hasOrder = Object.keys(params ?? {}).some((key) =>
    key.startsWith('order[')
  )

  const { data, ...rest } = useGet(
    {
      url: BASE,
      params: hasOrder
        ? params
        : {
            ...params,
            [DEFAULT_ARTIFACTS_ORDER_KEY]: DEFAULT_ARTIFACTS_ORDER_ATTRIBUTE
          }
    },
    undefined,
    options
  )

  return {
    data: data as {
      data: IArtifact[]
      info: PaginationInfo
    },
    ...rest
  }
}

export const useGetArtifactService = (
  id?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet(
    {
      url: `${BASE}/${id}`
    },
    undefined,
    { enabled: Boolean(id), ...options }
  )

  return {
    data: data as IArtifact,
    ...rest
  }
}

// Download do artefato pelo subpath unificado de OTA (apk .apk / firmware .zip).
// O backend responde com o binário; montamos o arquivo no cliente via object URL.
export const useDownloadArtifactService = () => {
  const { mutate, ...rest } = useMutate('/ota-download', 'GET')

  const downloadArtifact = async (artifact: IArtifact) => {
    const blob = (await mutate({
      url: `/ota-download/artifact/${artifact.id}`,
      responseType: 'blob'
    })) as Blob

    const isApk = artifact.kind === ArtifactKind.APK
    const type = isApk
      ? 'application/vnd.android.package-archive'
      : 'application/zip'
    const ext = isApk ? 'apk' : 'zip'
    const name = [artifact.kind.toLowerCase(), artifact.deviceType, artifact.version]
      .filter(Boolean)
      .join('-')

    const url = URL.createObjectURL(new Blob([blob], { type }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${name}.${ext}`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  return { mutate: downloadArtifact, ...rest }
}
