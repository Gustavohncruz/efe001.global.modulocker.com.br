import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  IconInfoCircle,
  IconSettings,
  IconSwitchHorizontal,
  IconUserShield
} from '@tabler/icons-react'
import { RowOptions } from '@/components/common'
import { useLoginStore } from '@/store'
import type { IVoltsDeviceResponse } from '../../types'
import { useServicesVoltsDevicesActions } from '../services'
import { ModalSelectOwner } from './modal-select-owner'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface DevicesContextMenuProps {
  data: IVoltsDeviceResponse
  refetch?: () => void
}

const DevicesContextMenu = ({ data, refetch }: DevicesContextMenuProps) => {
  const [modalSetOwner, setModalSetOwner] = useState(false)
  const [modalSwapOwner, setModalSwapOwner] = useState(false)

  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { currentAccount } = useLoginStore()

  const isBackoffice = useMemo(
    () => currentAccount?.type === 'backoffice',
    [currentAccount]
  )

  const hasOwner = Boolean(data.ownerId)

  const { putDevicesLinkOwner, loadingLinkOwner } =
    useServicesVoltsDevicesActions()

  const handleLinkOwner = (ownerId: string) => {
    toast.promise(
      putDevicesLinkOwner({ ownerId, voltstations: [data.id] }).then(() => {
        setModalSetOwner(false)
        setModalSwapOwner(false)
        refetch?.()
      }),
      {
        loading: 'Atribuindo administrador...',
        success: hasOwner
          ? 'Administrador alterado com sucesso!'
          : 'Dispositivo vinculado com sucesso!'
      }
    )
  }

  const items = useMemo(() => {
    const details = [
      {
        Icon: <IconInfoCircle size={14} />,
        label: 'Detalhes',
        fn: () =>
          navigate(`/voltstation/devices/edit/${data.id}`, {
            state: { from: origin }
          })
      }
    ]

    if (!isBackoffice) return details

    return [
      ...details,
      {
        Icon: <IconSettings size={14} />,
        label: 'DraftSettings',
        fn: () =>
          navigate(`/voltstation/devices/draftsettings/${data.id}`, {
            state: { from: origin }
          })
      },
      hasOwner
        ? {
            Icon: <IconSwitchHorizontal size={14} />,
            label: 'Trocar administrador',
            fn: () => setModalSwapOwner(true)
          }
        : {
            Icon: <IconUserShield size={14} />,
            label: 'Definir administrador',
            fn: () => setModalSetOwner(true)
          }
    ]
  }, [data.id, isBackoffice, hasOwner, navigate, origin])

  return (
    <>
      <RowOptions items={items} />

      {modalSetOwner && (
        <ModalSelectOwner
          open={modalSetOwner}
          title="Atribuir Dispositivo ao Administrador"
          description="Selecione um administrador para o dispositivo."
          loading={loadingLinkOwner}
          onClose={() => setModalSetOwner(false)}
          onConfirm={handleLinkOwner}
        />
      )}

      {modalSwapOwner && (
        <ModalSelectOwner
          open={modalSwapOwner}
          title={`Trocar administrador (SN: ${data.serialNumber})`}
          description="Selecione um novo administrador para o dispositivo."
          excludePhone={data.ownerPhone}
          requireConfirm
          loading={loadingLinkOwner}
          onClose={() => setModalSwapOwner(false)}
          onConfirm={handleLinkOwner}
        />
      )}
    </>
  )
}

export { DevicesContextMenu }
