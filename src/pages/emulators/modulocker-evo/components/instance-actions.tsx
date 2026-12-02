import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import {
  IconPlayerPlay,
  IconPlayerStop,
  IconScreenShare,
  IconTrash
} from '@tabler/icons-react'
import { Modal, RowOptions } from '@/components/common'
import { emulatorInstanceActions, type IEmulatorInstance } from '../../types'
import { useServicesEmulatorInstanceActions } from '../services'

const REMOVE_CONFIRM_DELAY_SECS = 3

interface InstanceActionsProps {
  data: IEmulatorInstance
  refetch: () => void
  onOpen: (instance: IEmulatorInstance) => void
}

/**
 * @param data a instância da linha
 * @param refetch recarrega a listagem depois de uma ação
 * @param onOpen abre a tela da instância
 */
const InstanceActions = ({ data, refetch, onOpen }: InstanceActionsProps) => {
  const [modalRemove, setModalRemove] = useState(false)

  const { startInstance, stopInstance, removeInstance, removingInstance } =
    useServicesEmulatorInstanceActions(data.id)

  const items = useMemo(() => {
    const { canOpen, canStart, canStop } = emulatorInstanceActions(data.runtime)

    const start = () =>
      toast
        .promise(startInstance({ data: {} }), {
          loading: 'Iniciando...',
          success: 'Instância iniciando.',
          error: 'Não foi possível iniciar a instância.'
        })
        .then(refetch)

    const stop = () =>
      toast
        .promise(stopInstance({ data: {} }), {
          loading: 'Parando...',
          success: 'Instância parada.',
          error: 'Não foi possível parar a instância.'
        })
        .then(refetch)

    return [
      ...(canOpen
        ? [
            {
              Icon: <IconScreenShare size={14} />,
              label: 'Abrir',
              fn: () => onOpen(data)
            }
          ]
        : []),
      ...(canStart
        ? [{ Icon: <IconPlayerPlay size={14} />, label: 'Iniciar', fn: start }]
        : []),
      ...(canStop
        ? [{ Icon: <IconPlayerStop size={14} />, label: 'Parar', fn: stop }]
        : []),
      {
        Icon: <IconTrash size={14} />,
        label: 'Excluir',
        fn: () => setModalRemove(true)
      }
    ]
  }, [data, onOpen, refetch, startInstance, stopInstance])

  const handleRemove = () => {
    toast
      .promise(removeInstance({ data: {} }), {
        loading: 'Excluindo...',
        success: 'Instância excluída.',
        error: 'Não foi possível excluir a instância.'
      })
      .then(() => {
        setModalRemove(false)
        refetch()
      })
  }

  return (
    <>
      <RowOptions items={items} />

      <Modal
        open={modalRemove}
        title="Excluir instância"
        text={`A instância "${data.name}" e os dados gravados nela (banco local e configurações do app) serão apagados. Deseja excluir?`}
        confirmText="Excluir"
        confirmDelaySecs={REMOVE_CONFIRM_DELAY_SECS}
        loading={removingInstance}
        onClose={() => setModalRemove(false)}
        onConfirm={handleRemove}
      />
    </>
  )
}

export { InstanceActions }
