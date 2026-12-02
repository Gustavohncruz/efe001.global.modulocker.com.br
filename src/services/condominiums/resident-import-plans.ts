import { useGet, useMutate } from '@/hooks/useHttpRequest'
import type {
  IImportSearchResponse,
  IPlanApproveResult,
  IPlanBucket,
  IPlanCancelResult,
  IPlanRow,
  IPlanRowPatch,
  IResidentImportPlan
} from '@/pages/condominiums/types'
import type { CustomSWRConfiguration } from '@/types/common'
import { toSearchBody } from '@/services/mlsw/to-search-body'

const PLANS_URL = '/residents/import-plan'

export const useSearchResidentImportPlansService = (
  params: Record<string, unknown>
) => {
  const { data, mutate, ...rest } = useMutate(`${PLANS_URL}/search`, 'POST')

  const searchImportPlans = async () =>
    (await mutate({ data: { ...toSearchBody(params), expand: true } })) as
      | IImportSearchResponse
      | undefined

  return {
    data: data as IImportSearchResponse,
    mutate: searchImportPlans,
    ...rest
  }
}

export const useGetResidentImportPlan = (
  planId?: string,
  options?: CustomSWRConfiguration
) => {
  const { data, ...rest } = useGet({ url: `${PLANS_URL}/${planId}` }, undefined, {
    enabled: Boolean(planId),
    ...options
  })

  return { data: data as IResidentImportPlan, ...rest }
}

export const usePostResidentImportPlan = () => {
  const { mutate, ...rest } = useMutate(PLANS_URL, 'POST')

  const postResidentImportPlan = async (condoId: string, file: File) => {
    const form = new FormData()
    form.append('condoId', condoId)
    form.append('file', file)

    return await mutate({ data: form })
  }

  return { mutate: postResidentImportPlan, ...rest }
}

export const usePostResidentImportPlanSheets = () => {
  const { mutate, ...rest } = useMutate(PLANS_URL, 'POST')

  const postSheets = async (planId: string, sheets: string[]) =>
    await mutate({ url: `${PLANS_URL}/${planId}/sheets`, data: { sheets } })

  return { mutate: postSheets, ...rest }
}

export const usePatchResidentImportPlanRow = () => {
  const { mutate, ...rest } = useMutate(PLANS_URL, 'PATCH')

  const patchRow = async (planId: string, rowId: number, data: IPlanRowPatch) =>
    (await mutate({ url: `${PLANS_URL}/${planId}/rows/${rowId}`, data })) as
      | IPlanRow
      | undefined

  return { mutate: patchRow, ...rest }
}

export const usePutResidentImportPlanConformance = () => {
  const { mutate, ...rest } = useMutate(PLANS_URL, 'PUT')

  const putConformance = async (
    planId: string,
    kindId: string,
    data: { buckets: IPlanBucket[]; loose: string[] }
  ) =>
    await mutate({ url: `${PLANS_URL}/${planId}/conformance/${kindId}`, data })

  return { mutate: putConformance, ...rest }
}

export const usePostResidentImportPlanApprove = () => {
  const { mutate, ...rest } = useMutate(PLANS_URL, 'POST')

  const approve = async (planId: string) =>
    (await mutate({ url: `${PLANS_URL}/${planId}/approve` })) as
      | IPlanApproveResult
      | undefined

  return { mutate: approve, ...rest }
}

export const usePostResidentImportPlanCancel = () => {
  const { mutate, ...rest } = useMutate(PLANS_URL, 'POST')

  const cancel = async (planId: string) =>
    (await mutate({ url: `${PLANS_URL}/${planId}/cancel` })) as
      | IPlanCancelResult
      | undefined

  return { mutate: cancel, ...rest }
}

export const useDeleteResidentImportPlan = () => {
  const { mutate, ...rest } = useMutate(PLANS_URL, 'DELETE')

  const discard = async (planId: string) =>
    await mutate({ url: `${PLANS_URL}/${planId}` })

  return { mutate: discard, ...rest }
}

export const useDownloadResidentImportPlanFile = () => {
  const { mutate, ...rest } = useMutate(PLANS_URL, 'GET')

  const download = async (plan: IResidentImportPlan) => {
    const blob = (await mutate({
      url: `${PLANS_URL}/${plan.id}/file`,
      responseType: 'blob'
    })) as Blob | undefined

    if (!blob) return

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = plan.filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  return { mutate: download, ...rest }
}
