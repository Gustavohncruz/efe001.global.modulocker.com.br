import { useMemo } from 'react'
import { useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { IconRefresh } from '@tabler/icons-react'
import {
  DataViewerComponent,
  EmptyState,
  FieldCard,
  InfoBanner,
  RefreshButton,
  SectionTitle,
  SkeletonCard,
  StatusBadge
} from '@/components/common'
import { Button } from '@/components/form'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import { fixNameCase, formatPhone } from '@/utils'
import { formatDateTime, inviteStateOf } from '../../helpers'
import { RESIDENT_ENROLLS_TEXTS as T } from '../constants/texts'
import { syncColumns } from '../components'
import {
  useServicesGetPreEnrollDetail,
  useServicesResyncPreEnroll
} from '../services'

const CondoResidentEnrollDetail = () => {
  const { condominiumId = '', enrollId = '' } = useParams<{
    condominiumId: string
    enrollId: string
  }>()

  const { theme } = useTheme()

  const listPath = useOriginPath(
    `/condominiums/condominiums/resident-enrolls/${condominiumId}`
  )

  const {
    preEnrollDetail,
    preEnrollSyncRows,
    getPreEnrollDetail,
    preEnrollDetailFailed,
    loadingPreEnrollDetail,
    refreshingPreEnrollDetail
  } = useServicesGetPreEnrollDetail(enrollId)
  const { resyncPreEnroll, loadingResync } = useServicesResyncPreEnroll()

  const fields = useMemo(() => syncColumns(theme), [theme])

  const header: ContentHeader = childHeader(
    commonHeaders.condominiums.residents,
    {
      title: T.detail.title,
      goBack: listPath,
      extraCrumbs: [T.detail.title]
    }
  )

  const handleResync = () => {
    void toast
      .promise(resyncPreEnroll(enrollId), {
        loading: T.feedback.resyncing,
        success: T.feedback.resynced,
        error: T.feedback.resyncError
      })
      .then(() => getPreEnrollDetail())
      .catch(() => undefined)
  }

  if (loadingPreEnrollDetail) {
    return (
      <ContentWrapper contentHeader={header}>
        <PageContent>
          <div className="flex flex-col gap-6">
            <SkeletonCard mode="section" columnCount={4} />
            <SkeletonCard mode="table" lineCount={4} columnCount={3} />
          </div>
        </PageContent>
      </ContentWrapper>
    )
  }

  if (!preEnrollDetail) {
    return (
      <ContentWrapper contentHeader={header}>
        <PageContent>
          {preEnrollDetailFailed ? (
            <div className="flex flex-col items-center gap-3">
              <EmptyState className="w-full" message={T.detail.loadError} />
              <Button
                label={T.detail.retry}
                variant="outline"
                icon={<IconRefresh size={16} />}
                onClick={() => void getPreEnrollDetail()}
              />
            </div>
          ) : (
            <EmptyState message={T.detail.notFound} />
          )}
        </PageContent>
      </ContentWrapper>
    )
  }

  const state = inviteStateOf(preEnrollDetail.state)
  const answered = preEnrollDetail.state !== 'waiting'
  const synched =
    preEnrollDetail.synchedOnCondo && preEnrollDetail.synchedOnModulocker

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <SectionTitle
              title={T.detail.summary}
              action={
                <StatusBadge tone={state.tone} dot>
                  {state.label}
                </StatusBadge>
              }
            />

            <div className="grid grid-cols-12 gap-3">
              <div className="col-span-12 md:col-span-3">
                <FieldCard
                  label={T.detail.phone}
                  value={formatPhone(preEnrollDetail.phone) || '-'}
                />
              </div>
              <div className="col-span-12 md:col-span-3">
                <FieldCard
                  label={T.detail.condo}
                  value={
                    preEnrollDetail.condo?.name
                      ? fixNameCase(preEnrollDetail.condo.name)
                      : '-'
                  }
                />
              </div>
              <div className="col-span-6 md:col-span-3">
                <FieldCard
                  label={T.detail.startedAt}
                  value={formatDateTime(preEnrollDetail.startedAt)}
                />
              </div>
              <div className="col-span-6 md:col-span-3">
                <FieldCard
                  label={T.detail.ackedAt}
                  value={formatDateTime(preEnrollDetail.ackedAt)}
                />
              </div>
            </div>

            {preEnrollDetail.errorMessage && (
              <InfoBanner variant="error">
                {preEnrollDetail.errorMessage}
              </InfoBanner>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <SectionTitle
              title={T.detail.propagation}
              action={
                <div className="flex items-center gap-2">
                  <RefreshButton
                    onClick={() => getPreEnrollDetail()}
                    loading={refreshingPreEnrollDetail}
                  />
                  <Button
                    label={T.detail.resync}
                    variant="outline"
                    size="sm"
                    icon={<IconRefresh size={16} />}
                    disabled={!answered || synched || loadingResync}
                    onClick={handleResync}
                  />
                </div>
              }
            />

            {!answered && <InfoBanner>{T.sync.beforeAck}</InfoBanner>}

            {preEnrollDetail.modulockers.length === 0 && (
              <InfoBanner variant="warning">{T.sync.noModulockers}</InfoBanner>
            )}

            <DataViewerComponent
              fields={fields}
              data={preEnrollSyncRows}
              getRowKey={(row) => row.key}
              cardHeader={(row) => ({ title: fixNameCase(row.residentName) })}
              loading={refreshingPreEnrollDetail}
              paginated={false}
              minWidth={940}
            />
          </div>
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export default CondoResidentEnrollDetail
