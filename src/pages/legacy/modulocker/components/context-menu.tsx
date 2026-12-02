import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  IconSettings,
  IconCircleCheck,
  IconCircleX,
  IconDeviceGamepad3,
  IconCloudNetwork,
} from '@tabler/icons-react'
import toast from 'react-hot-toast'
import { Modal, RowOptions } from '@/components/common'
import { useAppDataStore } from '@/store'
import { useServicesLegacyModulocker } from '../services'
import type { ILegacyModulockerResponse } from '../../types'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface ModulockerContextMenuProps {
  data: ILegacyModulockerResponse
  refetch?: () => void
}

const ModulockerContextMenu = ({
  data,
  refetch,
}: ModulockerContextMenuProps) => {
  const [confirmConn, setConfirmConn] = useState(false)

  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const { postConnModulocker } = useServicesLegacyModulocker()

  const { pages } = useAppDataStore()
  const hasCommandCenter = useMemo(
    () =>
      pages.filter(({ path }) => path.includes('legacy/commandcenter')).length >
      0,
    [pages],
  )
  const hasBrokerConnection = useMemo(
    () =>
      pages.filter(({ path }) => path.includes('legacy/brokerconnection'))
        .length > 0,
    [pages],
  )

  const handleConnModulocker = (action: 'activate' | 'deactivate') => {
    toast
      .promise(postConnModulocker(data.serialNumber, action), {
        loading: 'Enviando...',
        success:
          action === 'activate'
            ? 'Instalação ativada!'
            : 'Instalação desativada!',
      })
      .then(() => {
        setConfirmConn(false)
        refetch?.()
      })
  }

  const items = useMemo(() => {
    const commandCenter = {
      Icon: <IconDeviceGamepad3 size={14} />,
      label: 'Central de Comando',
      fn: () => navigate(`/legacy/commandcenter/${data.serialNumber}`),
    }

    const common = [
      {
        Icon: <IconSettings size={14} />,
        label: 'Painel de Controle',
        fn: () =>
          navigate(`/legacy/modulocker/controlpanel/${data.serialNumber}`, {
            state: { from: origin }
          }),
      },
      {
        Icon: data.connIgnore ? (
          <IconCircleCheck size={14} />
        ) : (
          <IconCircleX size={14} />
        ),
        label: data.connIgnore ? 'Ativar Instalação' : 'Desativar Instalação',
        fn: () => setConfirmConn(true),
      },
    ]

    const brokerConnection = {
      Icon: <IconCloudNetwork size={14} />,
      label: 'Conexão com Broker',
      fn: () =>
        navigate(`/legacy/brokerconnection/${data.serialNumber}`, {
          state: { from: origin }
        }),
    }

    return [
      ...(hasCommandCenter ? [commandCenter] : []),
      ...common,
      ...(hasBrokerConnection ? [brokerConnection] : []),
    ]
  }, [
    data.serialNumber,
    navigate,
    origin,
    data.connIgnore,
    hasCommandCenter,
    hasBrokerConnection,
  ])
  return (
    <>
      <RowOptions items={items} />

      <Modal
        open={confirmConn}
        onClose={() => setConfirmConn(false)}
        onConfirm={() =>
          handleConnModulocker(data.connIgnore ? 'activate' : 'deactivate')
        }
        title={data.connIgnore ? 'Ativar Instalação' : 'Desativar Instalação'}
        text={`Tem certeza que deseja ${data.connIgnore ? 'ativar' : 'desativar'} o modulocker?`}
        size="sm"
      />
    </>
  )
}

export { ModulockerContextMenu }
