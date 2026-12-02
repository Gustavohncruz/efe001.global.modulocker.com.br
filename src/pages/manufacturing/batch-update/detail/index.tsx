import { useMemo } from 'react'
import { useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  FieldCard,
  ProgressBar,
  RefreshButton,
  StatusBadge
} from '@/components/common'
import { useTheme } from '@/theme'
import { artifactKindLabel } from '../../types'
import { useServicesCampaignActions, useServicesGetCampaign } from '../services'
import { campaignProgress, CampaignStateBadge, TargetsTable } from '../components'
import { childHeader, commonHeaders } from '@/helpers/headers'

const BatchUpdateDetail = () => {
  const { theme } = useTheme()
  const { id } = useParams<{ id: string }>()

  // refreshInterval: progresso "em tempo real" dos alvos (5s).
  const { campaign, getCampaign, loadingCampaign } = useServicesGetCampaign(
    id,
    { refreshInterval: 5000 }
  )
  const { postTargetRetrigger, retriggering } = useServicesCampaignActions()

  const targets = useMemo(() => campaign?.targets ?? [], [campaign?.targets])
  const appliedCount = useMemo(
    () => targets.filter((target) => target.applied).length,
    [targets]
  )
  const progress = useMemo(() => campaignProgress(campaign), [campaign])

  const onRetrigger = (targetId: string) => {
    toast
      .promise(postTargetRetrigger(targetId), {
        loading: 'Reenviando...',
        success: 'Dispositivo reenviado para atualização.'
      })
      .then(() => getCampaign())
  }

  const detailHeader = childHeader(commonHeaders.manufacturing.batchUpdate, {
    title: campaign?.publicCode || 'Detalhes da Campanha',
    goBack: '/fabricacao/atualizacao-em-lote'
  })

  return (
    <ContentWrapper contentHeader={detailHeader}>
      <PageContent>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {campaign?.publicCode && (
              <StatusBadge tone="primary">{campaign.publicCode}</StatusBadge>
            )}
            <CampaignStateBadge state={campaign?.campaignState} />
            {targets.length > 0 && (
              <span className="text-sm" style={{ color: theme.text.opacity }}>
                {appliedCount}/{targets.length} aplicado(s)
              </span>
            )}
          </div>
          <RefreshButton
            onClick={() => getCampaign()}
            loading={loadingCampaign}
          />
        </div>

        {campaign && (
          <ProgressBar
            value={progress.percent}
            failedValue={progress.failedPercent}
            status={progress.status}
            animated={progress.running}
            height={8}
          />
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <FieldCard
            label="Artefato"
            value={
              campaign
                ? `${artifactKindLabel(campaign.artifactKind)} · ${campaign.artifactVersion}`
                : '—'
            }
          />
          <FieldCard label="Tipo" value={campaign?.deviceType || '—'} />
          <FieldCard
            label="Início"
            value={
              campaign?.initAt
                ? dayjs(campaign.initAt).format('DD/MM/YYYY HH:mm')
                : '—'
            }
          />
          <div className="sm:col-span-2 lg:col-span-3">
            <FieldCard label="Descrição" value={campaign?.description || '—'} />
          </div>
        </div>

        <h2 className="text-base font-semibold">
          Dispositivos ({targets.length})
        </h2>

        {targets.length > 0 ? (
          <TargetsTable
            targets={targets}
            onRetrigger={onRetrigger}
            retriggering={retriggering}
          />
        ) : (
          !loadingCampaign && (
            <p className="text-sm" style={{ color: theme.text.opacity }}>
              Nenhum dispositivo nesta campanha.
            </p>
          )
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export default BatchUpdateDetail
