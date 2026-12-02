import { useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import {
  IconPencil,
  IconPlayerPause,
  IconPlayerPlay,
  IconTrash
} from '@tabler/icons-react'
import { Modal, RowOptions } from '@/components/common'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import { notifyConflict } from '../../components'
import type { IResourceSummary } from '../../types'
import { useServicesResourceActions } from '../services'

interface ResourceContextMenuProps {
  data: IResourceSummary
  refetch: () => void
}

const ResourceContextMenu = ({ data, refetch }: ResourceContextMenuProps) => {
  const navigate = useNavigate()
  const origin = useCurrentPathWithFilters()

  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const { patchResourceState, deleteResource } = useServicesResourceActions()

  const active = data.state === 'active'

  const toggleState = () =>
    toast
      .promise(patchResourceState(data.id, !active), {
        loading: active ? 'Inativando resource...' : 'Ativando resource...',
        success: active ? 'Resource inativado!' : 'Resource ativado!'
      })
      .then(refetch)
      .catch(notifyConflict)

  const handleDelete = () => {
    setDeleting(true)
    toast
      .promise(deleteResource(data.id), {
        loading: 'Excluindo resource...',
        success: 'Resource excluído!'
      })
      .then(() => {
        setConfirmDelete(false)
        refetch()
      })
      .catch(notifyConflict)
      .finally(() => setDeleting(false))
  }

  const items = [
    {
      Icon: <IconPencil size={14} />,
      label: 'Editar',
      fn: () => navigate(data.id, { state: { from: origin } })
    },
    {
      Icon: active ? <IconPlayerPause size={14} /> : <IconPlayerPlay size={14} />,
      label: active ? 'Inativar' : 'Ativar',
      fn: toggleState
    },
    {
      Icon: <IconTrash size={14} />,
      label: 'Excluir',
      fn: () => setConfirmDelete(true)
    }
  ]

  return (
    <>
      <RowOptions items={items} />
      <Modal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Excluir resource"
        text={`Confirma a exclusão do resource ${data.name}?`}
      />
    </>
  )
}

export { ResourceContextMenu }
