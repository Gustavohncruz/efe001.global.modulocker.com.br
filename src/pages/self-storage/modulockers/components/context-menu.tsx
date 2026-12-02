/* eslint-disable react-hooks/exhaustive-deps */
import { useMemo, useState, type FC } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  IconCreditCard,
  IconCreditCardOff,
  IconDeviceTabletDollar,
  IconInfoCircle,
  IconSettings,
  IconWallet
} from '@tabler/icons-react'
import { Modal, RowOptions } from '@/components/common'
import { useLoginStore } from '@/store'
import type { IModulockerResponse } from '../../types'
import { useModulockerPayments } from '../services'
import { ModalPaymentReader } from './modal-payment-reader'
import { ModalTefData } from './modal-tef-data'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface ModulockersContextMenuProps {
  data: IModulockerResponse
  refetch?: () => void
}

const ModulockersContextMenu: FC<ModulockersContextMenuProps> = ({
  data,
  refetch
}) => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const [readerModal, setReaderModal] = useState(false)
  const [tefDataModal, setTefDataModal] = useState(false)
  const [tefUseModal, setTefUseModal] = useState(false)

  const { currentAccount } = useLoginStore()
  const isBackoffice = currentAccount?.type === 'backoffice'

  const {
    paymentReaderData,
    getPaymentReader,
    putElginUse,
    loadingPutElginUse
  } = useModulockerPayments()

  const tefEnabled = data.useElginPayment

  const handlePaymentReader = () => {
    getPaymentReader(data.id).finally(() => setReaderModal(true))
  }

  const handleToggleTef = () => {
    toast
      .promise(
        putElginUse({
          serialNumber: data.serialNumber,
          useElginPayment: !tefEnabled
        }),
        {
          loading: tefEnabled ? 'Desabilitando TEF...' : 'Habilitando TEF...',
          success: `TEF ${tefEnabled ? 'desabilitado' : 'habilitado'} com sucesso!`,
          error: `Falha ao ${tefEnabled ? 'desabilitar' : 'habilitar'} o TEF.`
        }
      )
      .then(() => {
        setTefUseModal(false)
        refetch?.()
      })
  }

  const items = useMemo(() => {
    const commonList = [
      {
        Icon: <IconInfoCircle size={14} />,
        label: 'Editar',
        fn: () => navigate(`${data.id}`, { state: { from: origin } })
      },
      {
        Icon: <IconSettings size={14} />,
        label: 'Painel de Controle',
        fn: () => navigate(`/guarda-volumes/control-panel/${data.serialNumber}`)
      },
      {
        Icon: <IconWallet size={14} />,
        label: 'Leitora Sumup',
        fn: handlePaymentReader
      }
    ]

    const backofficeItems = [
      {
        Icon: <IconDeviceTabletDollar size={14} />,
        label: 'Dados TEF',
        fn: () => setTefDataModal(true)
      },
      {
        Icon: tefEnabled ? (
          <IconCreditCardOff size={14} />
        ) : (
          <IconCreditCard size={14} />
        ),
        label: `${tefEnabled ? 'Desabilitar' : 'Habilitar'} TEF`,
        fn: () => setTefUseModal(true)
      }
    ]

    return isBackoffice ? [...commonList, ...backofficeItems] : commonList
  }, [data.id, data.serialNumber, isBackoffice, tefEnabled, navigate])

  return (
    <>
      <RowOptions items={items} />

      <ModalPaymentReader
        open={readerModal}
        onClose={() => setReaderModal(false)}
        onConfirm={() => {
          setReaderModal(false)
          refetch?.()
        }}
        mlId={data.id}
        ownerId={data.gvOwnerId ?? ''}
        name={data.description}
        readerData={paymentReaderData}
      />

      <ModalTefData
        open={tefDataModal}
        onClose={() => setTefDataModal(false)}
        onConfirm={() => {
          setTefDataModal(false)
          refetch?.()
        }}
        serialNumber={data.serialNumber}
        elginTerminalId={data.elginTerminalId}
        elginTefCnpj={data.elginTefCnpj}
      />

      <Modal
        title={`${tefEnabled ? 'Desabilitar' : 'Habilitar'} TEF?`}
        text={`Tem certeza que deseja ${tefEnabled ? 'desabilitar' : 'habilitar'} o pagamento Elgin?`}
        open={tefUseModal}
        onClose={() => setTefUseModal(false)}
        onConfirm={handleToggleTef}
        confirmText="Confirmar"
        loading={loadingPutElginUse}
      />
    </>
  )
}

export { ModulockersContextMenu }
