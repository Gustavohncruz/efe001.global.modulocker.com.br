import { useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  IconCircleCheck,
  IconEdit,
  IconListNumbers,
  IconRefresh,
  IconRefreshAlert,
  IconRouter,
  IconSend,
  IconUserPlus
} from '@tabler/icons-react'
import {
  DataTable,
  EmptyState,
  InfoBanner,
  PaginationFooter,
  ProgressBar,
  RowOptions,
  SectionTitle,
  SkeletonCard,
  StatCard,
  StatusBadge
} from '@/components/common'
import { Button, Select } from '@/components/form'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import {
  RESIDENT_IMPORT_ITEM_STATUS,
  RESIDENT_IMPORT_STATUS,
  type IResidentImportItem,
  type ResidentImportItemStatus
} from '../../types'
import { itemColumns, RetryBanner, SyncJourney } from '../components'
import { useGetResidentImportItem } from '@/services/condominiums'
import {
  IMPORTS_BASE_PATH,
  IMPORT_STATUS_LABEL,
  IMPORT_STATUS_TONE,
  ITEM_STATUS_LABEL
} from '../constants'
import { useServicesResidentImportDetail } from '../services'
import {
  useCurrentPathWithFilters,
  useOriginPath
} from '@/hooks/useOriginPath'

const STATUS_OPTIONS = [
  { label: 'Todas as linhas', value: '' },
  ...Object.entries(ITEM_STATUS_LABEL).map(([value, label]) => ({
    value,
    label
  }))
]

const STATUS_PARAM = 'status'

const PAGE_PARAM = 'page'

const ResidentImportDetail = () => {
  const { condominiumId = '', importId = '' } = useParams<{
    condominiumId: string
    importId: string
  }>()

  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { theme } = useTheme()

  const [searchParams, setSearchParams] = useSearchParams()

  const status = (searchParams.get(STATUS_PARAM) ?? '') as
    | ResidentImportItemStatus
    | ''
  const page = Math.max(1, Number(searchParams.get(PAGE_PARAM)) || 1)

  const setListState = (next: { status?: string; page?: number }) =>
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current)
        const nextStatus = next.status ?? status
        const nextPage = next.page ?? page

        if (nextStatus) params.set(STATUS_PARAM, nextStatus)
        else params.delete(STATUS_PARAM)

        if (nextPage > 1) params.set(PAGE_PARAM, String(nextPage))
        else params.delete(PAGE_PARAM)

        return params
      },
      { replace: true }
    )

  const listPath = useOriginPath(`${IMPORTS_BASE_PATH}/${condominiumId}`)

  const [journeyOf, setJourneyOf] = useState<IResidentImportItem | null>(null)

  const { data: journeyItem, isLoading: loadingJourney } =
    useGetResidentImportItem(importId, journeyOf?.id)

  const {
    batch,
    batchNotFound,
    batchFailed,
    getBatch,
    items,
    itemsTotal,
    itemsPageSize,
    unitKinds,
    loadingBatch,
    loadingItems,
    postRetry,
    retrying,
    refresh
  } = useServicesResidentImportDetail(importId, status, page)

  const columns = useMemo(
    () => itemColumns(theme, unitKinds),
    [theme, unitKinds]
  )

  const total = batch?.total ?? 0
  const processed = batch?.processed ?? 0
  const failed = batch?.failed ?? 0
  const percent = (part: number) => (total ? (part / total) * 100 : 0)

  const handleRetry = () => {
    void toast
      .promise(postRetry(importId), {
        loading: 'Reenfileirando as linhas com falha...',
        success: 'Linhas reenfileiradas. O cadastro recomeça em segundo plano.',
        error: 'Falha ao reprocessar as linhas.'
      })
      .then(() => refresh())
      .catch(() => undefined)
  }

  const header: ContentHeader = childHeader(
    commonHeaders.condominiums.residentImports,
    {
      title: 'Acompanhamento da importação',
      goBack: listPath
    }
  )

  const totalPages = itemsPageSize
    ? Math.max(1, Math.ceil(itemsTotal / itemsPageSize))
    : 1

  if (!batch && !loadingBatch) {
    return (
      <ContentWrapper contentHeader={header}>
        <PageContent>
          {batchFailed && !batchNotFound ? (
            <div className="flex flex-col items-center gap-3">
              <EmptyState
                className="w-full"
                message="Não foi possível carregar a importação"
              />
              <Button
                label="Tentar de novo"
                variant="outline"
                icon={<IconRefresh size={16} />}
                onClick={() => void getBatch()}
              />
            </div>
          ) : (
            <EmptyState message="Importação não encontrada" />
          )}
        </PageContent>
      </ContentWrapper>
    )
  }

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        {loadingBatch && !batch ? (
          <SkeletonCard mode="stat" />
        ) : (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <SectionTitle
                title="Resumo"
                action={
                  batch && (
                    <StatusBadge tone={IMPORT_STATUS_TONE[batch.status]} dot>
                      {IMPORT_STATUS_LABEL[batch.status]}
                    </StatusBadge>
                  )
                }
              />

              <ProgressBar
                value={percent(processed - failed)}
                failedValue={percent(failed)}
                status={batch ? IMPORT_STATUS_TONE[batch.status] : 'default'}
                animated={batch?.status === RESIDENT_IMPORT_STATUS.Running}
                height={10}
              />

              <div className="grid grid-cols-10 gap-3">
                <div className="col-span-5 md:col-span-2">
                  <StatCard
                    icon={<IconListNumbers size={20} />}
                    label="Linhas"
                    value={total}
                  />
                </div>
                <div className="col-span-5 md:col-span-2">
                  <StatCard
                    icon={<IconUserPlus size={20} />}
                    label="Criados"
                    tone="success"
                    value={batch?.created ?? 0}
                  />
                </div>
                <div className="col-span-5 md:col-span-2">
                  <StatCard
                    icon={<IconCircleCheck size={20} />}
                    label="Atualizados"
                    tone="warning"
                    value={batch?.updated ?? 0}
                  />
                </div>
                <div className="col-span-5 md:col-span-2">
                  <StatCard
                    icon={<IconSend size={20} />}
                    label="Convidados"
                    tone="primary"
                    value={batch?.invited ?? 0}
                  />
                </div>
                <div className="col-span-5 md:col-span-2">
                  <StatCard
                    icon={<IconRefreshAlert size={20} />}
                    label="Falhas"
                    tone={failed ? 'error' : 'default'}
                    value={failed}
                  />
                </div>
              </div>

              {batch?.status === RESIDENT_IMPORT_STATUS.Queued && (
                <InfoBanner variant="info">
                  {batch.queuePosition
                    ? `Esta planilha começa quando as ${batch.queuePosition} da frente terminarem — roda uma por vez.`
                    : 'Esta planilha é a próxima da fila: começa assim que a atual terminar.'}
                </InfoBanner>
              )}

              {batch?.status === RESIDENT_IMPORT_STATUS.Done &&
                !!batch.pendingExternalCalls && (
                  <InfoBanner variant="warning">
                    {`${batch.pendingExternalCalls} morador(es) ainda com sincronismo em aberto — o cadastro entrou na base, mas o legado ou algum modulocker não confirmou.`}
                  </InfoBanner>
                )}

              {batch?.errorMessage && (
                <InfoBanner variant="error">{batch.errorMessage}</InfoBanner>
              )}

              {batch?.status === RESIDENT_IMPORT_STATUS.Done && (
                <RetryBanner
                  failed={failed}
                  loading={retrying}
                  onRetry={handleRetry}
                />
              )}
            </div>

            <div className="flex flex-col gap-3">
              <SectionTitle
                title="Linhas da planilha"
                action={
                  <div className="w-full md:w-64">
                    <Select
                      options={STATUS_OPTIONS}
                      value={status}
                      onChange={(value) =>
                        setListState({ status: String(value), page: 1 })
                      }
                    />
                  </div>
                }
              />

              <DataTable
                columns={columns}
                data={items}
                getRowKey={(row) => row.id}
                loading={loadingItems}
                paginated={false}
                minWidth={980}
                getRowAccentColor={(row) =>
                  row.status === RESIDENT_IMPORT_ITEM_STATUS.Failed
                    ? theme.text.error
                    : undefined
                }
                renderRowAction={(row) => (
                  <RowOptions
                    items={
                      row.status === RESIDENT_IMPORT_ITEM_STATUS.Failed
                        ? [
                            {
                              Icon: <IconEdit size={14} />,
                              label: 'Corrigir a linha',
                              fn: () =>
                                navigate(
                                  `${IMPORTS_BASE_PATH}/${condominiumId}/detail/${importId}/item/${row.id}`,
                                  { state: { from: origin } }
                                )
                            }
                          ]
                        : [
                            {
                              Icon: <IconRouter size={14} />,
                              label: 'Ver o sincronismo',
                              fn: () => setJourneyOf(row)
                            }
                          ]
                    }
                  />
                )}
              />

              {itemsTotal > 0 && (
                <PaginationFooter
                  currentLimit={itemsPageSize}
                  currentPageIndex={page - 1}
                  totalPages={totalPages}
                  canPreviousPage={page > 1}
                  canNextPage={page < totalPages}
                  total={itemsTotal}
                  onFirstPage={() => setListState({ page: 1 })}
                  onPreviousPage={() => setListState({ page: page - 1 })}
                  onNextPage={() => setListState({ page: page + 1 })}
                  onLastPage={() => setListState({ page: totalPages })}
                  onPageSizeChange={() => undefined}
                />
              )}

              {journeyOf && (
                <SyncJourney
                  name={journeyOf.name}
                  sync={journeyItem?.sync}
                  loading={loadingJourney}
                  onClose={() => setJourneyOf(null)}
                />
              )}
            </div>
          </div>
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export default ResidentImportDetail
