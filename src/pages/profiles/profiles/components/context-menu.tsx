import { useMemo, useState } from 'react'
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
import type { IProfileWithResources } from '../../types'
import { useServicesProfileActions } from '../services'

interface ProfileContextMenuProps {
  data: IProfileWithResources
  refetch: () => void
}

const ProfileContextMenu = ({ data, refetch }: ProfileContextMenuProps) => {
  const navigate = useNavigate()
  const origin = useCurrentPathWithFilters()

  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const { patchProfileState, deleteProfile } = useServicesProfileActions()

  const active = data.state === 'active'

  const toggleState = () =>
    toast
      .promise(patchProfileState(data.id, !active), {
        loading: active ? 'Inativando perfil...' : 'Ativando perfil...',
        success: active ? 'Perfil inativado!' : 'Perfil ativado!'
      })
      .then(refetch)
      .catch(notifyConflict)

  const handleDelete = () => {
    setDeleting(true)
    toast
      .promise(deleteProfile(data.id), {
        loading: 'Excluindo perfil...',
        success: 'Perfil excluído!'
      })
      .then(() => {
        setConfirmDelete(false)
        refetch()
      })
      .catch(notifyConflict)
      .finally(() => setDeleting(false))
  }

  const items = useMemo(
    () => [
      {
        Icon: <IconPencil size={14} />,
        label: 'Editar',
        fn: () => navigate(data.id, { state: { from: origin } })
      },
      {
        Icon: active ? (
          <IconPlayerPause size={14} />
        ) : (
          <IconPlayerPlay size={14} />
        ),
        label: active ? 'Inativar' : 'Ativar',
        fn: toggleState
      },
      {
        Icon: <IconTrash size={14} />,
        label: 'Excluir',
        fn: () => setConfirmDelete(true)
      }
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, active, navigate, origin]
  )

  return (
    <>
      <RowOptions items={items} />
      <Modal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Excluir perfil"
        text={`Confirma a exclusão do perfil ${data.name}?`}
      />
    </>
  )
}

export { ProfileContextMenu }
