import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { QRCodeCanvas } from 'qrcode.react'
import {
  IconBan,
  IconPackageImport,
  IconRefresh,
  IconSquarePlus,
  IconTool
} from '@tabler/icons-react'
import {
  IconTextButton,
  Modal,
  ModalContainer,
  RefreshButton
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { fixNameCase } from '@/utils'
import {
  useDeliveryPicturesService,
  useDeliveryVideosService,
  useGetTransactionByIdService,
  useTransactionsActions
} from '../services'
import { ACTION_UNAVAILABLE_MESSAGE } from '../constants/messages'
import {
  cancelActionFailureMessage,
  findFailedPickupSession,
  groupVideoSessions,
  hasFailedAction,
  lastPickupDoorError
} from '../helpers'
import {
  Container,
  DeliveryVideos,
  TransactionHeader,
  TransactionDetailsSkeleton,
  TransactionHistory,
  TransactionMessage
} from './components'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const LIST_PATH = '/condominiums/transactions'
const CONDO_LIST_PATH = '/condominiums/condominiums/transactions'
const PARK_EVO_DEVICE_PATH = '/dashboards/park-evo/dispositivos'
const QR_CODE_ELEMENT_ID = 'transaction-details-qrcode'

// Estados nos quais não há mais controles disponíveis para a encomenda.
const FINAL_STATES = ['CANCELED', 'PICKED', 'COLLECTED']

type TransactionAction =
  | 'renew'
  | 'cancel'
  | 'collect'
  | 'append'
  | 'handledelivery'

const ACTION_MAP: Record<
  TransactionAction,
  { icon: ReactNode; label: string }
> = {
  cancel: { icon: <IconBan size={18} />, label: 'Cancelar' },
  collect: { icon: <IconPackageImport size={18} />, label: 'Coletar' },
  renew: { icon: <IconRefresh size={18} />, label: 'Renovar' },
  append: { icon: <IconSquarePlus size={18} />, label: 'Adicionar' },
  handledelivery: { icon: <IconTool size={18} />, label: 'Tratar' }
}

const CondoTransactionsDetailsPage = () => {
  const { transactionId, condominiumId, serialNumber } = useParams<{
    transactionId: string
    condominiumId: string
    serialNumber: string
  }>()
  const transactionsPath = useOriginPath(
    condominiumId ? `${CONDO_LIST_PATH}/${condominiumId}` : LIST_PATH
  )

  const [confirmAction, setConfirmAction] = useState<TransactionAction | null>(
    null
  )
  const [awaitingTicket, setAwaitingTicket] = useState(false)
  const [showQrCodeModal, setShowQrCodeModal] = useState(false)
  const [showNoAgentModal, setShowNoAgentModal] = useState(false)
  const [loadingMessages, setLoadingMessages] = useState(false)

  const {
    transactionData,
    getTransaction,
    loadingTransaction,
    refreshingTransaction
  } = useGetTransactionByIdService(transactionId)

  const { videos, getVideos, loadingVideos, refreshingVideos } =
    useDeliveryVideosService(transactionId)
  const { pictures, getPictures, refreshingPictures } =
    useDeliveryPicturesService(transactionId)

  const {
    renewTransactions,
    cancelTransactions,
    collectTransaction,
    appendTransaction,
    handleTransaction,
    getAgentsByCondo,
    qrCodeData,
    loadingAction
  } = useTransactionsActions()

  const data = transactionData

  const videosRef = useRef<HTMLDivElement>(null)

  const failedPickupSessionId = useMemo(
    () =>
      findFailedPickupSession(
        groupVideoSessions(videos),
        lastPickupDoorError(data?.steps)?.at
      ),
    [videos, data?.steps]
  )

  const showPickupVideo = failedPickupSessionId
    ? () => videosRef.current?.scrollIntoView({ behavior: 'smooth' })
    : undefined

  const actions = useMemo(
    () => (data?.actions ?? []).map((action) => action.toLowerCase()),
    [data?.actions]
  )

  const residentName = data?.residents?.[0]?.name

  const confirmMessages: Record<
    TransactionAction,
    { title: string; text: string; confirmText: string }
  > = {
    renew: {
      title: 'Renovar o prazo de retirada',
      text: 'Confirma a renovação do prazo de retirada?',
      confirmText: 'Renovar'
    },
    cancel: {
      title: 'Cancelar Encomenda',
      text: 'Confirma o cancelamento desta encomenda?',
      confirmText: 'Cancelar'
    },
    collect: {
      title: 'Coletar Encomenda',
      text: `Essa ação exibirá o QR Code para coletar a encomenda ${residentName ? `de ${fixNameCase(residentName)} ` : ''}no box ${data?.tag}. Coletar?`,
      confirmText: 'Coletar'
    },
    append: {
      title: 'Adicionar Encomenda',
      text: `Essa ação exibirá o QR Code para adicionar encomenda ${residentName ? `de ${fixNameCase(residentName)} ` : ''}no box ${data?.tag}. Adicionar?`,
      confirmText: 'Adicionar'
    },
    handledelivery: {
      title: 'Tratar Entrega',
      text: 'Confirma o tratamento desta entrega?',
      confirmText: 'Tratar'
    }
  }

  const controlItems = useMemo(
    () =>
      (['cancel', 'collect', 'renew', 'append', 'handledelivery'] as const)
        .filter((action) => actions.includes(action))
        .map((action) => ({ action, ...ACTION_MAP[action] })),
    [actions]
  )

  const hasControls = useMemo(
    () =>
      !!data &&
      !FINAL_STATES.includes(data.transactionState) &&
      controlItems.length > 0,
    [data, controlItems]
  )

  const refreshing =
    refreshingTransaction ||
    refreshingVideos ||
    refreshingPictures ||
    loadingAction ||
    loadingMessages

  const handleRefresh = () => {
    getTransaction()
    getVideos()
    getPictures()
  }

  // Antes de qualquer ação, verifica se o condomínio possui agentes.
  const handleAction = async (action: TransactionAction) => {
    if (!data) return
    const result = await getAgentsByCondo(data.condoId)
    const hasAgent = (result?.data?.length ?? 0) > 0

    if (!hasAgent) {
      setShowNoAgentModal(true)
      return
    }

    setConfirmAction(action)
  }

  const handleConfirm = () => {
    const action = confirmAction
    if (!action || !data) return

    if (action === 'renew' || action === 'cancel') {
      let failure: string | undefined
      const request = (
        action === 'renew'
          ? renewTransactions({ deliveries: [data.id] })
          : cancelTransactions({ deliveries: [data.id] })
      ).then((response) => {
        if (hasFailedAction(response)) {
          failure =
            action === 'cancel'
              ? cancelActionFailureMessage(response)
              : ACTION_UNAVAILABLE_MESSAGE
          throw new Error(failure)
        }
        return response
      })

      const messages =
        action === 'renew'
          ? {
              loading: 'Renovando...',
              success: 'Encomenda renovada com sucesso!',
              error: (error: Error) =>
                error?.message === ACTION_UNAVAILABLE_MESSAGE
                  ? ACTION_UNAVAILABLE_MESSAGE
                  : 'Falha ao renovar a encomenda.'
            }
          : {
              loading: 'Cancelando...',
              success: 'Encomenda cancelada com sucesso!',
              error: (error: Error) =>
                failure && error?.message === failure
                  ? failure
                  : 'Falha ao cancelar a encomenda.'
            }

      toast
        .promise(request, messages)
        .then(() => getTransaction())
        .catch(() => undefined)
      setConfirmAction(null)
      return
    }

    // Ações de QR Code: payload com adminId/phone aleatórios (mesmo
    // comportamento do legado).
    const randomPhone = `55119${Math.floor(Math.random() * 1e8)
      .toString()
      .padStart(8, '0')}`

    const payload = {
      id: data.id,
      adminId: crypto.randomUUID(),
      phone: randomPhone
    }

    const qrCodeRequests = {
      collect: collectTransaction,
      append: appendTransaction,
      handledelivery: handleTransaction
    }

    setConfirmAction(null)

    qrCodeRequests[action](payload)
      .then((response) => {
        if (hasFailedAction(response)) {
          toast.error(ACTION_UNAVAILABLE_MESSAGE)
          return
        }
        setAwaitingTicket(true)
      })
      .catch(() => undefined)
  }

  useEffect(() => {
    if (awaitingTicket && qrCodeData?.ticket) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShowQrCodeModal(true)
      setAwaitingTicket(false)
    }
  }, [awaitingTicket, qrCodeData])

  const handleCopyQrCode = () => {
    const canvas = document.getElementById(
      QR_CODE_ELEMENT_ID
    ) as HTMLCanvasElement | null

    if (!canvas) return

    canvas.toBlob((blob) => {
      if (!blob) {
        toast.error('Não foi possível copiar o QR Code')
        return
      }

      navigator.clipboard
        .write([new ClipboardItem({ 'image/png': blob })])
        .then(() => toast.success('QR Code copiado!'))
        .catch(() => toast.error('Não foi possível copiar o QR Code'))
    })
  }

  const title =
    data?.condoDescription && data?.mlDescription
      ? `${fixNameCase(data.condoDescription)} - ${fixNameCase(data.mlDescription)}`
      : 'Detalhes da Encomenda'

  const header: ContentHeader = serialNumber
    ? childHeader(commonHeaders.dashboard.parkEvo, {
        title,
        goBack: `${PARK_EVO_DEVICE_PATH}/${serialNumber}?aba=encomendas`,
        extraCrumbs: [serialNumber, 'Encomenda']
      })
    : childHeader(commonHeaders.condominiums.transactions, {
        title,
        goBack: transactionsPath
      })

  const dialog = confirmAction ? confirmMessages[confirmAction] : null

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        {loadingTransaction ? (
          <TransactionDetailsSkeleton
            actions={
              <RefreshButton onClick={handleRefresh} loading />
            }
          />
        ) : (
          <>
            <div className="flex w-full flex-col gap-2">
              <TransactionHeader
                data={data}
                onShowPickupVideo={showPickupVideo}
              />
              <div className="flex justify-end">
                <RefreshButton
                  onClick={handleRefresh}
                  loading={refreshing}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-4">
                {hasControls && (
                  <Container>
                    <p className="mb-3 text-xs font-semibold uppercase">
                      Controles
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {controlItems.map(({ action, icon, label }) => (
                        <IconTextButton
                          key={action}
                          icon={icon}
                          label={label}
                          color={action === 'cancel' ? 'error' : 'primary'}
                          onClick={() => handleAction(action)}
                        />
                      ))}
                    </div>
                  </Container>
                )}
                <Container>
                  <p className="mb-3 text-xs font-semibold uppercase">
                    Histórico da Encomenda
                  </p>
                  <TransactionHistory
                    steps={data?.steps}
                    onShowPickupVideo={showPickupVideo}
                  />
                </Container>
              </div>

              <Container>
                <p className="mb-3 text-xs font-semibold uppercase">
                  Mensagens Enviadas
                </p>
                {data?.residents?.length ? (
                  <TransactionMessage
                    data={data.residents}
                    onLoadingChange={setLoadingMessages}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <span className="text-sm">Nenhuma mensagem enviada</span>
                  </div>
                )}
              </Container>
            </div>

            <div ref={videosRef} className="scroll-mt-24">
              <Container>
                <p className="mb-3 text-xs font-semibold uppercase">
                  {pictures.length > 0
                    ? 'Vídeos e Foto da Operação'
                    : 'Vídeo da Operação'}
                </p>
                <DeliveryVideos
                  deliveryId={transactionId}
                  videos={videos}
                  summary={data?.video}
                  loading={loadingVideos}
                  pictures={pictures}
                  failedPickupSessionId={failedPickupSessionId}
                />
              </Container>
            </div>
          </>
        )}
      </PageContent>

      <Modal
        open={confirmAction !== null}
        title={dialog?.title ?? ''}
        text={dialog?.text}
        confirmText={dialog?.confirmText}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirm}
        loading={loadingAction}
      />

      <ModalContainer
        open={showNoAgentModal}
        title="Ação não disponível"
        onClose={() => setShowNoAgentModal(false)}
      >
        <p>
          Não há agentes cadastrados neste condomínio. Esta ação não pode ser
          executada.
        </p>
      </ModalContainer>

      <ModalContainer
        open={showQrCodeModal}
        title="QR Code"
        size="noSize"
        onClose={() => setShowQrCodeModal(false)}
      >
        {qrCodeData?.ticket && (
          <div className="flex flex-col items-center gap-2 p-2">
            <span className="text-xs font-semibold">
              Clique na imagem para copiar
            </span>
            <QRCodeCanvas
              id={QR_CODE_ELEMENT_ID}
              value={qrCodeData.ticket}
              size={312}
              bgColor="#ffffff"
              fgColor="#000000"
              level="M"
              marginSize={4}
              onClick={handleCopyQrCode}
              className="cursor-pointer"
            />
          </div>
        )}
      </ModalContainer>
    </ContentWrapper>
  )
}

export default CondoTransactionsDetailsPage
