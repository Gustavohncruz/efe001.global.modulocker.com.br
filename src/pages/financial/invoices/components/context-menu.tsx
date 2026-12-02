import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import {
  IconFileInvoice,
  IconQrcode,
  IconSend,
  IconX
} from '@tabler/icons-react'
import { Modal, RowOptions } from '@/components/common'
import type { MenuItem } from '@/components/common/table/row-options'
import { useInvoiceActions } from '../services'
import { ModalCancelInvoice } from './modal-cancel-invoice'
import type { IInvoiceResponse } from '../../types'

interface InvoiceContextMenuProps {
  data: IInvoiceResponse
  refetch?: () => void
}

const iconProps = { size: 14 }

const InvoiceContextMenu = ({ data, refetch }: InvoiceContextMenuProps) => {
  const { getDownloadInvoiceReceipt, resendInvoice, loadingAction } =
    useInvoiceActions()

  const [cancelModal, setCancelModal] = useState(false)
  const [resendModal, setResendModal] = useState(false)

  const handleResend = () => {
    toast
      .promise(resendInvoice(data.id), {
        loading: 'Reenviando...',
        success: 'E-mail reenviado com sucesso!',
        error: 'Não foi possível reenviar o e-mail.'
      })
      .then(() => {
        setResendModal(false)
        refetch?.()
      })
  }

  const items = useMemo<MenuItem[]>(() => {
    const viewInvoice: MenuItem = {
      Icon: <IconQrcode {...iconProps} />,
      label: 'Ver Boleto',
      fn: () => window.open(data.invoiceUrl, '_blank')
    }

    if (data.status === 'Cancelled') {
      return [viewInvoice]
    }

    if (data.hasReceipt) {
      return [
        {
          Icon: <IconFileInvoice {...iconProps} />,
          label: 'Baixar Recibo',
          fn: () =>
            getDownloadInvoiceReceipt(
              data.id,
              `recibo-${data.invoiceNumber ?? data.id}.pdf`
            )
        }
      ]
    }

    return [
      viewInvoice,
      {
        Icon: <IconSend {...iconProps} />,
        label: 'Reenviar E-mail',
        fn: () => setResendModal(true)
      },
      {
        Icon: <IconX {...iconProps} />,
        label: 'Cancelar Fatura',
        fn: () => setCancelModal(true)
      }
    ]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  return (
    <>
      <RowOptions items={items} />

      {cancelModal && (
        <ModalCancelInvoice
          open={cancelModal}
          invoice={data}
          onClose={() => setCancelModal(false)}
          onConfirm={() => {
            setCancelModal(false)
            refetch?.()
          }}
        />
      )}

      <Modal
        open={resendModal}
        title="Reenviar E-mail"
        text="Deseja reenviar o e-mail com esta fatura?"
        confirmText="Reenviar"
        onClose={() => setResendModal(false)}
        onConfirm={handleResend}
        loading={loadingAction}
      />
    </>
  )
}

export { InvoiceContextMenu }
