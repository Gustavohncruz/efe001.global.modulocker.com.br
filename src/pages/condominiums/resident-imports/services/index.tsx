import {
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useState
} from 'react'
import { PageTitles, useGetFiltersAndOrders } from '@/services/filters'
import {
  useDeleteResidentImportPlan,
  useDownloadResidentImportPlanFile,
  useGetResidentImportPlan,
  usePatchResidentImportPlanRow,
  usePostResidentImportPlan,
  usePostResidentImportPlanApprove,
  usePostResidentImportPlanCancel,
  usePostResidentImportPlanSheets,
  usePutResidentImportPlanConformance,
  useGetResidentImport,
  useGetResidentImportItem,
  useGetResidentImportItems,
  useGetUnitKind,
  usePostResidentImportRetry,
  usePutResidentImportItem,
  useRenewResidentPreEnrollService,
  useSearchResidentImportPlansService
} from '@/services/condominiums'
import type {
  ICondominiumKindUnit,
  IResidentImportBatch,
  IResidentImportPlan,
  ResidentImportItemStatus,
  ResidentImportStage
} from '../../types'
import {
  RESIDENT_IMPORT_PLAN_STATUS,
  RESIDENT_IMPORT_STAGE,
  RESIDENT_IMPORT_STATUS
} from '../../types'
import { toList } from '../../helpers/response-list'

const REFRESH_MS = 4000

const UNSENT_REFRESH_MS = 60000

const IN_FLIGHT: string[] = [
  RESIDENT_IMPORT_STATUS.Pending,
  RESIDENT_IMPORT_STATUS.Running
]

const refreshIntervalOf = (batch?: IResidentImportBatch) =>
  batch && IN_FLIGHT.includes(batch.status) ? REFRESH_MS : 0

const PLAN_IN_FLIGHT: string[] = [
  RESIDENT_IMPORT_PLAN_STATUS.Pending,
  RESIDENT_IMPORT_PLAN_STATUS.Parsing
]

const PLAN_UNSENT: string[] = [
  RESIDENT_IMPORT_PLAN_STATUS.SheetSelection,
  RESIDENT_IMPORT_PLAN_STATUS.Review
]

const planRefreshIntervalOf = (plan?: IResidentImportPlan) => {
  if (!plan) return 0
  if (PLAN_IN_FLIGHT.includes(plan.status)) return REFRESH_MS
  if (!PLAN_UNSENT.includes(plan.status)) return 0

  return plan.report?.total === (plan.rows ?? []).length ? 0 : UNSENT_REFRESH_MS
}

const MOVING_STAGES: ResidentImportStage[] = [
  RESIDENT_IMPORT_STAGE.Queued,
  RESIDENT_IMPORT_STAGE.Reading,
  RESIDENT_IMPORT_STAGE.Importing
]

/**
 * @returns o status HTTP do erro do SWR, quando a falha veio do servidor
 */
const statusOf = (error: unknown) =>
  (error as { response?: { status?: number } } | undefined)?.response?.status

export const useServicesUnitKinds = (condoId?: string) => {
  const { data, isLoading } = useGetUnitKind(condoId)

  const unitKinds = useMemo<ICondominiumKindUnit[]>(() => {
    return [...toList(data)].sort((a, b) => a.index - b.index)
  }, [data])

  return {
    unitKinds: condoId ? unitKinds : [],
    loadingUnitKinds: isLoading
  }
}

export const useServicesResidentImportDetail = (
  importId: string,
  status: ResidentImportItemStatus | '',
  page: number
) => {
  const {
    data: batch,
    error: batchError,
    mutate: getBatch,
    isLoading: loadingBatch
  } = useGetResidentImport(importId, {
    refreshInterval: refreshIntervalOf
  })

  const {
    data: items,
    mutate: getItems,
    isLoading: loadingItems,
    isValidating: refreshingItems
  } = useGetResidentImportItems(
    importId,
    { page, ...(status ? { status } : {}) },
    { refreshInterval: () => refreshIntervalOf(batch) }
  )

  const { mutate: postRetry, isLoading: retrying } =
    usePostResidentImportRetry()
  const { mutate: putItem, isLoading: savingItem } = usePutResidentImportItem()

  const { unitKinds } = useServicesUnitKinds(batch?.condoId)

  const refresh = async () => {
    await getBatch()
    await getItems()
  }

  return {
    batch,
    batchNotFound: statusOf(batchError) === 404,
    batchFailed: Boolean(batchError) && statusOf(batchError) !== 404,
    items: items?.data ?? [],
    itemsTotal: items?.total ?? 0,
    itemsPageSize: items?.pageSize ?? 0,
    unitKinds,
    getBatch,
    loadingBatch,
    loadingItems,
    refreshingItems,
    postRetry,
    retrying,
    putItem,
    savingItem,
    refresh
  }
}

export const useServicesResidentImportItem = (
  importId: string,
  itemId: string
) => {
  const {
    data,
    error,
    mutate: getItem,
    isLoading
  } = useGetResidentImportItem(importId, itemId)
  const { data: batch } = useGetResidentImport(importId)
  const { unitKinds, loadingUnitKinds } = useServicesUnitKinds(batch?.condoId)
  const { mutate: putItem, isLoading: savingItem } = usePutResidentImportItem()

  return {
    item: data,
    itemNotFound: statusOf(error) === 404,
    itemFailed: Boolean(error) && statusOf(error) !== 404,
    getItem,
    unitKinds,
    loadingItem: isLoading || loadingUnitKinds,
    putItem,
    savingItem
  }
}

export const useServicesResidentImportPlanNew = () => {
  const { mutate: postPlan, isLoading: uploading } = usePostResidentImportPlan()

  return { postPlan, uploading }
}

export const useServicesImportFilters = () => {
  const { data, error } = useGetFiltersAndOrders(
    PageTitles.CONDO_RESIDENT_IMPORTS
  )

  const filterableAttributes = useMemo(
    () =>
      new Set<string>(
        ((data?.filters ?? []) as { attribute: string }[]).map(
          (filter) => filter.attribute
        )
      ),
    [data]
  )

  const orderableAttributes = useMemo(
    () =>
      new Set<string>(
        ((data?.orders ?? []) as { attribute: string }[]).map(
          (order) => order.attribute
        )
      ),
    [data]
  )

  return {
    filterableAttributes,
    orderableAttributes,
    filtersReady: Boolean(data || error)
  }
}

export const useServicesSearchImports = (params: Record<string, unknown>) => {
  const {
    data,
    error,
    mutate: search,
    isLoading
  } = useSearchResidentImportPlansService(params)

  const searchImports = useCallback(
    () => search().catch(() => undefined),
    [search]
  )

  const moving =
    !error &&
    (data?.data ?? []).some(
      (item) => MOVING_STAGES.includes(item.stage) && !item.invites
    )

  const [pollingImports, setPollingImports] = useState(false)

  const poll = useEffectEvent(() => {
    setPollingImports(true)
    void searchImports().finally(() => setPollingImports(false))
  })

  useEffect(() => {
    if (!moving) return

    const interval = setInterval(poll, REFRESH_MS)
    return () => clearInterval(interval)
  }, [moving])

  return {
    imports: data?.data ?? [],
    importsInfo: data?.info,
    searchImports,
    importsFailed: Boolean(error) && !data,
    loadingImports: !data && !error,
    refreshingImports: isLoading,
    pollingImports
  }
}

export const useServicesResidentImportPlan = (planId: string) => {
  const [planFetchedAt, setPlanFetchedAt] = useState<number>()
  const markPlanFetched = useCallback(() => setPlanFetchedAt(Date.now()), [])

  const {
    data: plan,
    error: planError,
    mutate: getPlan,
    isLoading: loadingPlan,
    isValidating: refreshingPlan
  } = useGetResidentImportPlan(planId, { onSuccess: markPlanFetched })
  const planRefreshMs = planError ? 0 : planRefreshIntervalOf(plan)
  const nextPlanRefreshAt =
    refreshingPlan || !planRefreshMs || !planFetchedAt
      ? undefined
      : planFetchedAt + planRefreshMs

  useEffect(() => {
    if (!nextPlanRefreshAt) return

    const timer = setTimeout(
      () => void getPlan(),
      Math.max(nextPlanRefreshAt - Date.now(), 0)
    )

    return () => clearTimeout(timer)
  }, [nextPlanRefreshAt, getPlan])

  const { unitKinds } = useServicesUnitKinds(plan?.condo?.id)

  const { mutate: postSheets, isLoading: savingSheets } =
    usePostResidentImportPlanSheets()
  const { mutate: patchRow, isLoading: savingRow } =
    usePatchResidentImportPlanRow()
  const { mutate: putConformance, isLoading: savingConformance } =
    usePutResidentImportPlanConformance()
  const { mutate: approvePlan, isLoading: approving } =
    usePostResidentImportPlanApprove()
  const { mutate: discardPlan, isLoading: discarding } =
    useDeleteResidentImportPlan()
  const { mutate: cancelPlan, isLoading: canceling } =
    usePostResidentImportPlanCancel()
  const { mutate: downloadFile, isLoading: downloading } =
    useDownloadResidentImportPlanFile()
  const { mutate: renewInvite, isLoading: renewing } =
    useRenewResidentPreEnrollService()

  return {
    plan,
    planNotFound: statusOf(planError) === 404,
    planFailed: Boolean(planError) && statusOf(planError) !== 404,
    unitKinds,
    getPlan,
    loadingPlan,
    refreshingPlan,
    nextPlanRefreshAt,
    postSheets,
    savingSheets,
    patchRow,
    savingRow,
    putConformance,
    savingConformance,
    approvePlan,
    approving,
    discardPlan,
    discarding,
    cancelPlan,
    canceling,
    downloadFile,
    downloading,
    renewInvite,
    renewing
  }
}
