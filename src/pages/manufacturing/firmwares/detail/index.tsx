import { useNavigate, useParams } from 'react-router-dom'
import dayjs from 'dayjs'
import { IconDownload, IconSpeakerphone } from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { FieldCard, RefreshButton } from '@/components/common'
import { Button } from '@/components/form'
import {
  useServicesDownloadArtifact,
  useServicesGetArtifact
} from '../services'
import { KindBadge } from '../components'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const FirmwaresDetail = () => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { id } = useParams<{ id: string }>()

  const { artifact, getArtifact, loadingArtifact } = useServicesGetArtifact(id)
  const { downloadArtifact, downloadingArtifact } = useServicesDownloadArtifact()

  const detailHeader = childHeader(commonHeaders.manufacturing.firmwares, {
    title: artifact?.version
      ? `Artefato · ${artifact.version}`
      : 'Detalhes do Artefato',
    goBack: '/fabricacao/firmwares',
    crumb: 'Firmwares'
  })

  return (
    <ContentWrapper contentHeader={detailHeader}>
      <PageContent>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <KindBadge kind={artifact?.kind} />
          <div className="flex flex-wrap items-center gap-2">
            <RefreshButton
              onClick={() => getArtifact()}
              loading={loadingArtifact}
            />
            <Button
              label="Download"
              type="button"
              icon={<IconDownload size={16} />}
              disabled={!artifact || downloadingArtifact}
              onClick={() => artifact && downloadArtifact(artifact)}
            />
            <Button
              label="Nova campanha"
              type="button"
              icon={<IconSpeakerphone size={16} />}
              disabled={!artifact}
              onClick={() =>
                navigate('/fabricacao/atualizacao-em-lote/add', {
                  state: { from: origin }
                })
              }
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <FieldCard label="Versão" value={artifact?.version ?? '—'} />
          <FieldCard label="Tipo/Placa" value={artifact?.deviceType || '—'} />
          <FieldCard
            label="Security version"
            value={
              artifact ? String(artifact.securityVersion) : '—'
            }
          />
          <FieldCard
            label="Assinado"
            value={artifact ? (artifact.signed ? 'Sim' : 'Não') : '—'}
          />
          <FieldCard
            label="Criado em"
            value={
              artifact?.createdAt
                ? dayjs(artifact.createdAt).format('DD/MM/YYYY HH:mm')
                : '—'
            }
          />
          <FieldCard label="Arquivo" value={artifact?.file || '—'} />
        </div>

        <FieldCard label="Hash (SHA-256)" value={artifact?.hash || '—'} />
        <FieldCard label="Descrição" value={artifact?.description || '—'} />
      </PageContent>
    </ContentWrapper>
  )
}

export default FirmwaresDetail
