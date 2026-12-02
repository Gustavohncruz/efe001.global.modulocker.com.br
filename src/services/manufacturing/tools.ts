import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type { IManufacturingTool } from '@/pages/manufacturing/types'
import type { CustomSWRConfiguration } from '@/types/common'

const BASE = '/manufacturing-tools'

// Versão corrente de cada placa: o endpoint devolve uma ferramenta por
// boardType, sem paginação.
export const useGetManufacturingToolsLatestService = (
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet({ url: `${BASE}/latest` }, undefined, options)

  return {
    data: (data ?? []) as IManufacturingTool[],
    ...rest
  }
}

export const usePostManufacturingToolService = () => {
  const { mutate, ...rest } = useMutate(BASE, 'POST')

  const postManufacturingTool = async (data: FormData) =>
    await mutate({
      data,
      headers: { 'Content-Type': 'multipart/form-data' }
    })

  return { mutate: postManufacturingTool, ...rest }
}

export const useDownloadManufacturingToolService = () => {
  const { mutate, ...rest } = useMutate(`${BASE}/download`, 'GET')

  const downloadManufacturingTool = async (tool: IManufacturingTool) => {
    const blob = (await mutate({
      url: `${BASE}/download/${tool.id}`,
      responseType: 'blob'
    })) as Blob

    const url = URL.createObjectURL(new Blob([blob]))
    const link = document.createElement('a')
    link.href = url
    link.download = tool.fileName
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  return { mutate: downloadManufacturingTool, ...rest }
}
