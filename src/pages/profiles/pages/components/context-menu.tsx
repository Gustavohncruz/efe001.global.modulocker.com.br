import { useMemo, useState } from 'react'
import { IconPencil, IconTrash } from '@tabler/icons-react'
import { Modal, RowOptions } from '@/components/common'
import { useServicesPages } from '../services'
import type { IPagesResponse } from '../../types'
import { ModalPageData } from './modal-page-data'
import toast from 'react-hot-toast'

interface PagesContextMenuProps {
  data: IPagesResponse
  refetch?: () => void
}

const PagesContextMenu = ({ data, refetch }: PagesContextMenuProps) => {
  const [modalConfirmDelete, setModalConfirmDelete] = useState(false)
  const [modalPageData, setModalPageData] = useState(false)

  const { deletePages } = useServicesPages('DELETE')

  const handleDelete = () => {
    toast
      .promise(deletePages([data.id]), {
        loading: 'Excluindo...',
        success: 'Página excluída com sucesso!'
      })
      .then(() => {
        setModalConfirmDelete(false)
        refetch?.()
      })
  }

  const items = useMemo(
    () => [
      {
        Icon: <IconPencil size={14} />,
        label: 'Editar',
        fn: () => setModalPageData(true)
      },
      {
        Icon: <IconTrash size={14} />,
        label: 'Excluir',
        fn: () => setModalConfirmDelete(true)
      }
    ],
    []
  )
  return (
    <>
      <RowOptions items={items} />

      <ModalPageData
        open={modalPageData}
        data={data}
        onClose={() => setModalPageData(false)}
        onConfirm={() => {
          refetch?.()
          setTimeout(() => setModalPageData(false), 750)
        }}
      />
      <Modal
        open={modalConfirmDelete}
        onClose={() => setModalConfirmDelete(false)}
        onConfirm={handleDelete}
        loading={false}
        title="Excluir Página"
        text={`Confirma a exclusão da Página ${data.name.toUpperCase()}?`}
      />
    </>
  )
}

export { PagesContextMenu }
