import { useEffect, useMemo, useState, type FC } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { QRCodeCanvas } from 'qrcode.react'
import {
  IconBan,
  IconClockPlus,
  IconInfoCircle,
  IconPackageImport,
  IconRefresh,
  IconSquarePlus,
  IconTool
} from '@tabler/icons-react'
import { Modal, ModalContainer, RowOptions } from '@/components/common'
import type { MenuItem } from '@/components/common/table/row-options'
import { fixNameCase } from '@/utils'
import type { ITransactionsResponse } from '../../types'
import { ACTION_UNAVAILABLE_MESSAGE } from '../constants/messages'
import {
  cancelActionFailureMessage,
  hasFailedAction,
  type ITransactionMenuAccess,
  type TransactionAction
} from '../helpers'
import { useTransactionsActions } from '../services'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import { PickupExtended } from './pickup-extended'

type ConfirmableAction = Exclude<TransactionAction, 'pickupextended'>

const QR_CODE_ELEMENT_ID = 'transaction-qrcode'

interface TransactionsContextMenuProps {
  data: ITransactionsResponse
  access: ITransactionMenuAccess
  refetch?: () => void
}

const TransactionsContextMenu: FC<TransactionsContextMenuProps> = ({
  data,
  access,
  refetch
}) => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const [confirmAction, setConfirmAction] = useState<ConfirmableAction | null>(
    null
  )
  const [showPickupExtended, setShowPickupExtended] = useState(false)
  const [awaitingTicket, setAwaitingTicket] = useState(false)
  const [showQrCodeModal, setShowQrCodeModal] = useState(false)
  const [showNoAgentModal, setShowNoAgentModal] = useState(false)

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

  const actions = useMemo(
    () => (data.actions ?? []).map((action) => action.toLowerCase()),
    [data.actions]
  )

  const residentName = data.residents?.[0]?.name

  const confirmMessages: Record<
    ConfirmableAction,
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
      text: `Essa ação exibirá o QR Code para coletar a encomenda ${residentName ? `de ${fixNameCase(residentName)} ` : ''}no box ${data.tag}. Coletar?`,
      confirmText: 'Coletar'
    },
    append: {
      title: 'Adicionar Encomenda',
      text: `Essa ação exibirá o QR Code para adicionar encomenda ${residentName ? `de ${fixNameCase(residentName)} ` : ''}no box ${data.tag}. Adicionar?`,
      confirmText: 'Adicionar'
    },
    handledelivery: {
      title: 'Tratar Entrega',
      text: 'Confirma o tratamento desta entrega?',
      confirmText: 'Tratar Entrega'
    }
  }

  const handleAction = async (action: ConfirmableAction) => {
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
    if (!action) return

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
        .then(() => refetch?.())
        .catch(() => undefined)
      setConfirmAction(null)
      return
    }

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

  const items = useMemo(() => {
    const details: MenuItem = {
      Icon: <IconInfoCircle size={14} />,
      label: 'Detalhes',
      fn: () => navigate(`${data.id}`, { state: { from: origin } })
    }

    const actionMap: Record<TransactionAction, MenuItem> = {
      renew: {
        Icon: <IconRefresh size={14} />,
        label: 'Renovar',
        fn: () => handleAction('renew')
      },
      cancel: {
        Icon: <IconBan size={14} />,
        label: 'Cancelar',
        fn: () => handleAction('cancel')
      },
      collect: {
        Icon: <IconPackageImport size={14} />,
        label: 'Coletar',
        fn: () => handleAction('collect')
      },
      append: {
        Icon: <IconSquarePlus size={14} />,
        label: 'Adicionar',
        fn: () => handleAction('append')
      },
      handledelivery: {
        Icon: <IconTool size={14} />,
        label: 'Tratar Entrega',
        fn: () => handleAction('handledelivery')
      },
      pickupextended: {
        Icon: <IconClockPlus size={14} />,
        label: 'Retirar expirado',
        fn: () => setShowPickupExtended(true)
      }
    }

    const actionItems = access.actions
      .filter((action) => actions.includes(action))
      .map((action) => actionMap[action])

    return [...(access.showDetails ? [details] : []), ...actionItems]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.id, navigate, origin, actions, access])

  if (!items.length) return null

  const canPickupExtended =
    access.actions.includes('pickupextended') &&
    actions.includes('pickupextended')

  const dialog = confirmAction ? confirmMessages[confirmAction] : null

  return (
    <>
      <RowOptions items={items} />

      <Modal
        open={confirmAction !== null}
        title={dialog?.title ?? ''}
        text={dialog?.text}
        confirmText={dialog?.confirmText}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirm}
        loading={loadingAction}
      />

      {canPickupExtended && (
        <PickupExtended
          open={showPickupExtended}
          onClose={() => setShowPickupExtended(false)}
          data={data}
        />
      )}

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
    </>
  )
}

export { TransactionsContextMenu }
