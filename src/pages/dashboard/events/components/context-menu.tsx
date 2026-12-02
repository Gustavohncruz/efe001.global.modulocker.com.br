import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  IconSettings,
  IconHistory,
  IconHeadset,
  IconRefreshAlert,
} from '@tabler/icons-react'
import { Modal, RowOptions } from '@/components/common'
import type { IEventsResponse } from '../../types'
import { converter } from '@/helpers/crypto'
import { useServicesEventActions } from '../services'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface EventContextMenuProps {
  data: IEventsResponse
  refetch?: () => void
}

const EventContextMenu = ({ data }: EventContextMenuProps) => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const [modalConfirmReset, setModalConfirmReset] = useState(false)
  const { postResetApp, loadingResetApp } = useServicesEventActions()

  const executeResetApp = () =>
    toast
      .promise(postResetApp(data.mlSn), {
        loading: 'Enviando...',
        success: 'Reset do App enviado!',
        error: 'Erro ao enviar Reset do App.',
      })
      .finally(() => setModalConfirmReset(false))

  const items = [
    {
      Icon: <IconSettings size={14} />,
      label: 'Painel de Controle',
      fn: () =>
        navigate(`/dashboards/park/controlpanel/${data.mlSn}`, {
          state: { from: origin }
        }),
    },
    {
      Icon: <IconHistory size={14} />,
      label: 'Detalhes',
      fn: () =>
        navigate(`../details/${converter(JSON.stringify(data))}`, {
          state: { from: origin }
        }),
    },
    {
      Icon: <IconHeadset size={14} />,
      label: 'Atendimentos',
      fn: () => navigate(`/support/legacy/${data.mlSn}`, { state: { from: origin } }),
    },
    {
      Icon: <IconRefreshAlert size={14} />,
      label: 'Reset App',
      fn: () => setModalConfirmReset(true),
    },
  ]

  return (
    <>
      <RowOptions items={items} />

      {modalConfirmReset && (
        <Modal
          open={modalConfirmReset}
          title={`Reset App - [${data.local}]`}
          text="Confirma a execução do Reset do App?"
          onConfirm={executeResetApp}
          onClose={() => setModalConfirmReset(false)}
          loading={loadingResetApp}
        />
      )}
    </>
  )
}

export { EventContextMenu }
