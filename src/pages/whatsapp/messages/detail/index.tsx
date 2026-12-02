import { useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  IconBuilding,
  IconDeviceMobile,
  IconFileCertificate,
  IconLink,
  IconPackage,
  IconSend,
  IconTimeline
} from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  EmptyState,
  IconTextButton,
  RefreshButton,
  Spinner
} from '@/components/common'
import { formatPhone } from '@/utils'
import { useServicesGetWppMessageDetail } from '../services'
import { formatterLabel } from '../components'
import {
  Container,
  MessageAttempts,
  MessageHeader,
  MessageLinks,
  MessageTimeline,
  ProofExportModal,
  SectionTitle
} from './components'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const MessageDetail = () => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { messageId } = useParams<{ messageId: string }>()
  const [proofOpen, setProofOpen] = useState(false)

  const { message, getWppMessage, loadingMessage } =
    useServicesGetWppMessageDetail(messageId)

  const goToListing = (filters: Record<string, string>) =>
    navigate(`/whatsapp/messages?${new URLSearchParams(filters)}`, {
      state: { from: origin }
    })

  // Atalhos para a listagem já filtrada pelo contexto desta mensagem.
  const shortcuts = !message
    ? []
    : ([
        {
          key: 'to',
          icon: <IconDeviceMobile size={16} />,
          label: 'Do número',
          onClick: () => goToListing({ 'to[eq]': message.to })
        },
        message.condoId && {
          key: 'condo',
          icon: <IconBuilding size={16} />,
          label: 'Do condomínio',
          onClick: () => goToListing({ 'condoId[eq]': message.condoId! })
        },
        message.deliveryId && {
          key: 'delivery',
          icon: <IconPackage size={16} />,
          label: 'Da entrega',
          onClick: () => goToListing({ 'deliveryId[eq]': message.deliveryId! })
        }
      ].filter(Boolean) as {
        key: string
        icon: ReactNode
        label: string
        onClick: () => void
      }[])

  const detailHeader = childHeader(commonHeaders.whatsapp.messages, {
    title: message
      ? `${formatterLabel(message.formatter)} · ${formatPhone(message.to)}`
      : 'Detalhes da Mensagem',
    goBack: '/whatsapp/messages'
  })

  return (
    <ContentWrapper contentHeader={detailHeader}>
      <Spinner active={loadingMessage} />

      <PageContent>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {shortcuts.map((shortcut) => (
              <IconTextButton
                key={shortcut.key}
                icon={shortcut.icon}
                label={shortcut.label}
                onClick={shortcut.onClick}
              />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {message && (
              <IconTextButton
                icon={<IconFileCertificate size={16} />}
                label="Exportar"
                onClick={() => setProofOpen(true)}
              />
            )}
            <RefreshButton
              onClick={() => getWppMessage()}
              loading={loadingMessage}
            />
          </div>
        </div>

        {!message && !loadingMessage ? (
          <EmptyState message="Mensagem não encontrada" />
        ) : (
          message && (
            <>
              <MessageHeader message={message} />

              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                <Container>
                  <SectionTitle icon={<IconTimeline size={14} />}>
                    Linha do tempo do envio
                  </SectionTitle>
                  <MessageTimeline trail={message.trail} />
                </Container>

                <Container>
                  <SectionTitle icon={<IconSend size={14} />}>
                    Tentativas ({message.trail?.length ?? 0})
                  </SectionTitle>
                  <MessageAttempts trail={message.trail} />
                </Container>
              </div>

              <Container>
                <SectionTitle icon={<IconLink size={14} />}>
                  Identificadores
                </SectionTitle>
                <MessageLinks message={message} />
              </Container>

              <ProofExportModal
                message={message}
                open={proofOpen}
                onClose={() => setProofOpen(false)}
              />
            </>
          )
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export default MessageDetail
