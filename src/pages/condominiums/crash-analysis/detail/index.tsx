import { useLocation, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { IconBug, IconRefresh, IconSearch } from '@tabler/icons-react'
import {
  CardList,
  EmptyState,
  FieldCard,
  RefreshButton,
  SectionTitle,
  SkeletonCard,
  StatusBadge
} from '@/components/common'
import { Button } from '@/components/form'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { childHeader, commonHeaders } from '@/helpers/headers'
import type { ICrashArtifact } from '../../types'
import { ArtifactCard, FindingCard } from '../components'
import {
  useServicesDownloadCrashArtifact,
  useServicesGetCrashCollection,
  useServicesReanalyzeCrashCollection
} from '../services'
import {
  COLLECTION_STATE_LABELS,
  COLLECTION_STATE_TONES,
  CRASH_ANALYSIS_PATH,
  canReanalyze,
  formatDateTime,
  isInProgress
} from '../helpers'

const CrashAnalysisDetail = () => {
  const { serialNumber = '', collectionId = '' } = useParams<{
    serialNumber: string
    collectionId: string
  }>()
  const { search } = useLocation()

  const header = childHeader(commonHeaders.condominiums.crashAnalysis, {
    title: 'Análise da coleta',
    goBack: `${CRASH_ANALYSIS_PATH}/${serialNumber}${search}`,
    extraCrumbs: [serialNumber, 'Análise da coleta']
  })

  const {
    collection,
    findings,
    artifacts,
    getCollection,
    loadingCollection,
    refreshingCollection
  } = useServicesGetCrashCollection(collectionId)

  const { reanalyze, reanalyzing } = useServicesReanalyzeCrashCollection()
  const { downloadArtifact } = useServicesDownloadCrashArtifact()

  const handleReanalyze = () => {
    toast
      .promise(reanalyze(collectionId), {
        loading: 'Pedindo nova análise...',
        success: 'Análise agendada.',
        error: 'Falha ao pedir a análise.'
      })
      .then(() => getCollection())
      .catch(() => undefined)
  }

  const handleDownload = (artifact: ICrashArtifact) => {
    downloadArtifact(
      artifact.id,
      `${artifact.kind}-${artifact.name}.txt`
    ).catch(() => undefined)
  }

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <SectionTitle
              title="Coleta"
              icon={<IconBug size={20} />}
              action={
                <div className="flex items-center gap-2">
                  <Button
                    label="Reanalisar"
                    variant="outline"
                    icon={<IconRefresh size={18} />}
                    disabled={!canReanalyze(collection) || reanalyzing}
                    onClick={handleReanalyze}
                  />
                  <RefreshButton
                    onClick={() => getCollection()}
                    loading={loadingCollection || refreshingCollection}
                  />
                </div>
              }
            />
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <FieldCard
                label="Modulocker"
                loading={loadingCollection}
                value={
                  collection
                    ? `${collection.serialNumber} - ${collection.modulockerName || '-'}`
                    : '-'
                }
              />
              <FieldCard
                label="Estado"
                loading={loadingCollection}
                value={
                  collection ? (
                    <StatusBadge
                      tone={COLLECTION_STATE_TONES[collection.collectionState]}
                      dot
                    >
                      {COLLECTION_STATE_LABELS[collection.collectionState]}
                    </StatusBadge>
                  ) : (
                    '-'
                  )
                }
              />
              <FieldCard
                label="Versão do app no device"
                loading={loadingCollection}
                value={collection?.deviceAppVersion || '-'}
              />
              <FieldCard
                label="Pedida em"
                loading={loadingCollection}
                value={formatDateTime(collection?.createdAt)}
              />
              <FieldCard
                label="Coletada em"
                loading={loadingCollection}
                value={formatDateTime(collection?.collectedAt)}
              />
              <FieldCard
                label="Analisada em"
                loading={loadingCollection}
                value={formatDateTime(collection?.analyzedAt)}
              />
              {collection?.errorMessage && (
                <FieldCard label="Erro" value={collection.errorMessage} />
              )}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <SectionTitle title="O que foi encontrado" />
            {loadingCollection ? (
              <SkeletonCard mode="card" />
            ) : findings.length > 0 ? (
              <div className="flex flex-col gap-4">
                {findings.map((finding) => (
                  <FindingCard key={finding.id} data={finding} />
                ))}
              </div>
            ) : (
              <EmptyState
                message={
                  isInProgress(collection)
                    ? 'A coleta ainda está em andamento.'
                    : 'Nenhum crash encontrado nesta coleta.'
                }
                icon={<IconSearch size={40} />}
              />
            )}
          </div>

          <div className="flex flex-col gap-3">
            <SectionTitle title="Artefatos coletados" />
            <CardList<ICrashArtifact>
              data={artifacts}
              loading={loadingCollection}
              paginated={false}
              emptyMessage="Nenhum artefato coletado ainda."
              columns={3}
              renderCard={(artifact) => (
                <ArtifactCard data={artifact} onDownload={handleDownload} />
              )}
            />
          </div>
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export default CrashAnalysisDetail
