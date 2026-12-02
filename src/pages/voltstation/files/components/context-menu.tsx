import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { IconEdit, IconTrash } from '@tabler/icons-react'
import { Modal, RowOptions } from '@/components/common'
import type { IVoltsFileResponse } from '../../types'
import { useServicesVoltsFilesActions } from '../services'
import { ModalEditDescription } from './modal-edit-description'

interface FilesContextMenuProps {
  data: IVoltsFileResponse
  refetch?: () => void
}

const FilesContextMenu = ({ data, refetch }: FilesContextMenuProps) => {
  const [modalEdit, setModalEdit] = useState(false)
  const [modalDelete, setModalDelete] = useState(false)

  const { deleteFile, loadingDelete } = useServicesVoltsFilesActions()

  const items = useMemo(
    () => [
      {
        Icon: <IconEdit size={14} />,
        label: 'Editar',
        fn: () => setModalEdit(true)
      },
      {
        Icon: <IconTrash size={14} />,
        label: 'Excluir',
        fn: () => setModalDelete(true)
      }
    ],
    []
  )

  const handleDelete = () => {
    toast
      .promise(deleteFile(data.id), {
        loading: 'Excluindo arquivo...',
        success: 'Arquivo excluído com sucesso!'
      })
      .then(() => {
        setModalDelete(false)
        refetch?.()
      })
  }

  const handleEditConfirm = () => {
    setModalEdit(false)
    refetch?.()
  }

  return (
    <>
      <RowOptions items={items} />

      <ModalEditDescription
        open={modalEdit}
        fileId={data.id}
        description={data.metadata?.description ?? ''}
        onClose={() => setModalEdit(false)}
        onConfirm={handleEditConfirm}
      />

      <Modal
        open={modalDelete}
        title="Excluir Arquivo"
        text="Tem certeza que deseja excluir este arquivo?"
        confirmText="Excluir"
        onClose={() => setModalDelete(false)}
        onConfirm={handleDelete}
        loading={loadingDelete}
      />
    </>
  )
}

export { FilesContextMenu }
