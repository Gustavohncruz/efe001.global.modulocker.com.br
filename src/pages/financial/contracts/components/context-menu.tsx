import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  IconCircleCheck,
  IconCircleX,
  IconCurrencyDollar,
  IconDiscount,
  IconPaperclip,
  IconPlayerPause,
  IconReceipt,
  IconThumbUp,
  IconX,
  IconZoomScan
} from '@tabler/icons-react'
import { Modal, RowOptions } from '@/components/common'
import type { MenuItem } from '@/components/common/table/row-options'
import { useContractsActions } from '../services'
import { ModalContractAction, type ContractAction } from './modal-action-confirm'
import { ModalAdjustPrice } from './modal-adjust-price'
import { ModalDiscount } from './modal-discount'
import { ModalAttachments } from './modal-attachments'
import type { IContractResponse } from '../../types'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface ContractsContextMenuProps {
  data: IContractResponse
  refetch?: () => void
}

const iconProps = { size: 14 }

const ContractsContextMenu = ({ data, refetch }: ContractsContextMenuProps) => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const { delContractDiscount, loadingAction } = useContractsActions()

  const [actionModal, setActionModal] = useState<ContractAction | null>(null)
  const [adjustPriceModal, setAdjustPriceModal] = useState(false)
  const [discountModal, setDiscountModal] = useState(false)
  const [cancelDiscountModal, setCancelDiscountModal] = useState(false)
  const [attachmentsModal, setAttachmentsModal] = useState(false)

  const goToDetails = () =>
    navigate(`/financial/contracts/${data.id}`, { state: { from: origin } })

  const handleModalConfirm = (close: () => void) => () => {
    close()
    refetch?.()
  }

  const handleCancelDiscount = () => {
    if (!data.pendingAdjustment) return
    toast
      .promise(delContractDiscount(data.pendingAdjustment.id), {
        loading: 'Cancelando...',
        success: 'Ajuste cancelado com sucesso!',
        error: 'Não foi possível cancelar o ajuste.'
      })
      .then(() => {
        setCancelDiscountModal(false)
        refetch?.()
      })
  }

  const items = useMemo<MenuItem[]>(() => {
    if (data.status === 'WaitingAck') {
      return [
        {
          Icon: <IconThumbUp {...iconProps} />,
          label: 'Confirmar Dados',
          fn: goToDetails
        }
      ]
    }

    const hasDiscount = Boolean(data.pendingAdjustment)
    const isBillingStopped =
      data.status === 'StopedBillings' || data.status === 'Cancelled'
    const hasAttachments = Boolean(data.attachments?.length)

    const discountItems: MenuItem[] = hasDiscount
      ? [
          {
            Icon: <IconDiscount {...iconProps} />,
            label: 'Editar Ajuste Próxima Fatura',
            fn: () => setDiscountModal(true)
          },
          {
            Icon: <IconX {...iconProps} />,
            label: 'Cancelar Ajuste Próxima Fatura',
            fn: () => setCancelDiscountModal(true)
          }
        ]
      : [
          {
            Icon: <IconDiscount {...iconProps} />,
            label: 'Ajustar Valor Próxima Fatura',
            fn: () => setDiscountModal(true)
          }
        ]

    const billingItem: MenuItem = isBillingStopped
      ? {
          Icon: <IconCircleCheck {...iconProps} />,
          label: 'Reativar Cobranças',
          fn: () => setActionModal('reactivate')
        }
      : {
          Icon: <IconPlayerPause {...iconProps} />,
          label: 'Suspender Cobranças',
          fn: () => setActionModal('suspend')
        }

    const attachmentItem: MenuItem = {
      Icon: <IconPaperclip {...iconProps} />,
      label: hasAttachments ? 'Visualizar Anexos' : 'Incluir Anexos',
      fn: () => setAttachmentsModal(true)
    }

    return [
      {
        Icon: <IconZoomScan {...iconProps} />,
        label: 'Detalhes',
        fn: goToDetails
      },
      {
        Icon: <IconReceipt {...iconProps} />,
        label: 'Faturas',
        fn: () =>
          navigate(`/financial/invoices/${data.id}`, { state: { from: origin } })
      },
      {
        Icon: <IconCircleX {...iconProps} />,
        label: 'Encerrar Locação',
        fn: () => setActionModal('endRental')
      },
      {
        Icon: <IconCurrencyDollar {...iconProps} />,
        label: 'Reajustar Valor do Contrato',
        fn: () => setAdjustPriceModal(true)
      },
      ...discountItems,
      billingItem,
      attachmentItem
    ]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, navigate])

  return (
    <>
      <RowOptions items={items} />

      {actionModal && (
        <ModalContractAction
          open={Boolean(actionModal)}
          action={actionModal}
          contract={data}
          onClose={() => setActionModal(null)}
          onConfirm={handleModalConfirm(() => setActionModal(null))}
        />
      )}

      {adjustPriceModal && (
        <ModalAdjustPrice
          open={adjustPriceModal}
          contract={data}
          onClose={() => setAdjustPriceModal(false)}
          onConfirm={handleModalConfirm(() => setAdjustPriceModal(false))}
        />
      )}

      {discountModal && (
        <ModalDiscount
          open={discountModal}
          contract={data}
          discount={data.pendingAdjustment}
          onClose={() => setDiscountModal(false)}
          onConfirm={handleModalConfirm(() => setDiscountModal(false))}
        />
      )}

      {attachmentsModal && (
        <ModalAttachments
          open={attachmentsModal}
          contract={data}
          onClose={() => setAttachmentsModal(false)}
          onConfirm={() => refetch?.()}
        />
      )}

      <Modal
        open={cancelDiscountModal}
        title="Cancelar Ajuste"
        text="Tem certeza que deseja cancelar o ajuste da próxima fatura?"
        confirmText="Confirmar"
        onClose={() => setCancelDiscountModal(false)}
        onConfirm={handleCancelDiscount}
        loading={loadingAction}
      />
    </>
  )
}

export { ContractsContextMenu }
