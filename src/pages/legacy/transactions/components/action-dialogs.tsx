import { useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { QRCodeCanvas } from 'qrcode.react'
import { Modal, ModalContainer } from '@/components/common'
import { fixNameCase } from '@/utils'
import type {
  ILegacyTransactionTicket,
  ILegacyTransactionsResponse
} from '../../types'
import type { LegacyTransactionAction } from '../helpers'
import { useLegacyTransactionsActions } from '../services'
import { LegacyPickupExtended } from './pickup-extended'

const QR_CODE_ELEMENT_ID = 'legacy-transaction-qrcode'

interface LegacyTransactionActionDialogsProps {
  data: ILegacyTransactionsResponse
  action: LegacyTransactionAction | null
  onClose: () => void
  onDone?: () => void
}

const LegacyTransactionActionDialogs: FC<
  LegacyTransactionActionDialogsProps
> = ({ data, action, onClose, onDone }) => {
  const [ticket, setTicket] = useState<ILegacyTransactionTicket | null>(null)

  const {
    cancelTransaction,
    renewTransaction,
    collectTransaction,
    appendTransaction,
    loadingAction
  } = useLegacyTransactionsActions()

  const recipientName = data.recipient?.name
  const recipient = recipientName ? `de ${fixNameCase(recipientName)} ` : ''

  const confirmMessages: Record<
    Exclude<LegacyTransactionAction, 'pickupextended'>,
    { title: string; text: string; confirmText: string }
  > = {
    renew: {
      title: 'Renovar o prazo de retirada',
      text: 'A renovação é enfileirada no legado e efetivada pelo serviço de fila do Delphi. Confirma?',
      confirmText: 'Renovar'
    },
    cancel: {
      title: 'Cancelar Encomenda',
      text: 'A caixa é liberada no equipamento antes de a encomenda ser cancelada. Confirma?',
      confirmText: 'Cancelar'
    },
    collect: {
      title: 'Coletar Encomenda',
      text: `Essa ação exibirá o QR Code para coletar a encomenda ${recipient}no box ${data.tag}. Coletar?`,
      confirmText: 'Coletar'
    },
    append: {
      title: 'Adicionar Encomenda',
      text: `Essa ação exibirá o QR Code para adicionar encomenda ${recipient}no box ${data.tag}. Adicionar?`,
      confirmText: 'Adicionar'
    }
  }

  const handleConfirm = () => {
    if (!action) return

    onClose()

    if (action === 'renew' || action === 'cancel') {
      const request =
        action === 'renew'
          ? renewTransaction(data.id)
          : cancelTransaction(data.id)

      toast
        .promise(
          request,
          action === 'renew'
            ? {
                loading: 'Renovando...',
                success: 'Renovação enfileirada no legado!',
                error: 'Falha ao renovar a encomenda.'
              }
            : {
                loading: 'Cancelando...',
                success: 'Encomenda cancelada com sucesso!',
                error: 'Falha ao cancelar a encomenda.'
              }
        )
        .then(() => onDone?.())
        .catch(() => undefined)

      return
    }

    const request =
      action === 'collect'
        ? collectTransaction(data.id)
        : appendTransaction(data.id)

    toast
      .promise(request, {
        loading: 'Gerando QR Code...',
        success: 'QR Code gerado!',
        error: 'Falha ao gerar o QR Code.'
      })
      .then((response) => {
        if (response?.ticket) setTicket(response)
        onDone?.()
      })
      .catch(() => undefined)
  }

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

  const dialog =
    action && action !== 'pickupextended' ? confirmMessages[action] : null

  return (
    <>
      <Modal
        open={dialog !== null}
        title={dialog?.title ?? ''}
        text={dialog?.text}
        confirmText={dialog?.confirmText}
        onClose={onClose}
        onConfirm={handleConfirm}
        loading={loadingAction}
      />

      <LegacyPickupExtended
        open={action === 'pickupextended'}
        data={data}
        onClose={onClose}
        onTicket={setTicket}
        onDone={onDone}
      />

      <ModalContainer
        open={Boolean(ticket)}
        title={ticket?.descr ?? 'QR Code'}
        size="noSize"
        onClose={() => setTicket(null)}
      >
        <div className="flex flex-col items-center gap-3">
          <QRCodeCanvas
            id={QR_CODE_ELEMENT_ID}
            value={ticket?.ticket ?? ''}
            size={256}
            level="M"
            marginSize={2}
          />
          <button
            type="button"
            className="cursor-pointer text-sm underline"
            onClick={handleCopyQrCode}
          >
            Copiar QR Code
          </button>
        </div>
      </ModalContainer>
    </>
  )
}

export { LegacyTransactionActionDialogs }
