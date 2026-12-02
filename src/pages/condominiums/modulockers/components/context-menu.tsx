import { useMemo, useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import {
  IconAntennaBars5,
  IconBox,
  IconCircleCheck,
  IconCircleOff,
  IconDeviceDesktopCog,
  IconEdit,
  IconEye,
  IconLayoutDashboard,
  IconPhoto,
  IconRowInsertBottom,
  IconDeviceGamepad3
} from '@tabler/icons-react'
import { CardSnapshot, Modal, RowOptions } from '@/components/common'
import type { ICondoModulockerResponse } from '../../types'
import { useModulockerStateService } from '../services'
import { DialogModulockerConnection } from './dialog-modulocker-connection'
import { DialogModulockerView } from './dialog-modulocker-view'
import { ModulockerRow } from './modulocker-row'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import { useAppDataStore, useLoginStore } from '@/store'

interface ModulockersContextMenuProps {
  data: ICondoModulockerResponse
  refetch?: () => void
}

const ModulockersContextMenu: FC<ModulockersContextMenuProps> = ({
  data,
  refetch
}) => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { pages } = useAppDataStore()
  const { currentAccount } = useLoginStore()
  const isBackoffice = currentAccount?.type === 'backoffice'
  const [copying, setCopying] = useState(false)
  const [openView, setOpenView] = useState(false)
  const [openConnection, setOpenConnection] = useState(false)
  const [openState, setOpenState] = useState(false)

  const { putModulockerState, savingState } = useModulockerStateService()

  const hasCommandsAccess = useMemo(
    () => pages.some(({ path }) => path.includes('condominiums/commands')),
    [pages]
  )

  const isActive = data.state === 'active'
  const stateVerb = isActive ? 'Inativar' : 'Ativar'

  const handleChangeState = () => {
    toast
      .promise(
        putModulockerState(data.serialNumber, isActive ? 'inactive' : 'active'),
        {
          loading: isActive ? 'Inativando...' : 'Ativando...',
          success: isActive
            ? 'Modulocker inativado com sucesso!'
            : 'Modulocker ativado com sucesso!',
          error: (err) =>
            err?.response?.data?.message ??
            `Erro ao ${stateVerb.toLowerCase()} o modulocker.`
        }
      )
      .then(() => {
        setOpenState(false)
        setTimeout(() => refetch?.(), 850)
      })
  }

  const items = useMemo(() => {
    const actionState = {
      Icon: isActive ? (
        <IconCircleOff size={14} />
      ) : (
        <IconCircleCheck size={14} />
      ),
      label: stateVerb,
      fn: () => setOpenState(true)
    }

    const commands = {
      Icon: <IconDeviceGamepad3 size={14} />,
      label: 'Comandos',
      fn: () => navigate(`/condominiums/commands/${data.serialNumber}`)
    }

    const copy = {
      Icon: <IconPhoto size={14} />,
      label: 'Copiar',
      fn: () => setCopying(true)
    }

    return [
      {
        Icon: <IconEye size={14} />,
        label: 'Ver Modulocker',
        fn: () => setOpenView(true)
      },
      {
        Icon: <IconBox size={14} />,
        label: 'Config. dos Boxes',
        fn: () =>
          navigate(`boxes/${data.serialNumber}`, { state: { from: origin } })
      },
      {
        Icon: <IconDeviceDesktopCog size={14} />,
        label: 'Config. do Dispositivo',
        fn: () =>
          navigate(`settings/${data.serialNumber}`, { state: { from: origin } })
      },
      {
        Icon: <IconRowInsertBottom size={14} />,
        label: 'Adicionar Módulo',
        fn: () =>
          navigate(`add-module/${data.serialNumber}`, {
            state: { from: origin }
          })
      },
      {
        Icon: <IconAntennaBars5 size={14} />,
        label: 'Conexão e chip',
        fn: () => setOpenConnection(true)
      },
      {
        Icon: <IconEdit size={14} />,
        label: 'Editar Modulocker',
        fn: () =>
          navigate(`edit/${data.serialNumber}`, { state: { from: origin } })
      },
      {
        Icon: <IconLayoutDashboard size={14} />,
        label: 'Painel de Controle',
        fn: () =>
          navigate(`/condominiums/controlpanel/${data.serialNumber}`, {
            state: { from: origin }
          })
      },
      ...(hasCommandsAccess ? [commands] : []),
      ...(isBackoffice ? [copy] : []),
      actionState
    ]
  }, [
    data.serialNumber,
    isActive,
    stateVerb,
    navigate,
    origin,
    hasCommandsAccess,
    isBackoffice
  ])

  return (
    <>
      <RowOptions items={items} />

      <CardSnapshot
        active={copying}
        onFinish={() => setCopying(false)}
        successMessage="Imagem do modulocker copiada!"
      >
        <ModulockerRow modulocker={data} snapshot />
      </CardSnapshot>

      <DialogModulockerView
        open={openView}
        onClose={() => setOpenView(false)}
        modules={data.modules}
      />

      <DialogModulockerConnection
        open={openConnection}
        onClose={() => setOpenConnection(false)}
        data={data}
        refetch={refetch}
      />

      <Modal
        open={openState}
        onClose={() => setOpenState(false)}
        onConfirm={handleChangeState}
        loading={savingState}
        title={`${stateVerb} Modulocker`}
        text={`Confirma ${isActive ? 'a inativação' : 'a ativação'} do Modulocker ${data.mlGroup?.ownerDescription} - ${data.description}, sn: ${data.serialNumber}?`}
        confirmText={stateVerb}
      />
    </>
  )
}

export { ModulockersContextMenu }
