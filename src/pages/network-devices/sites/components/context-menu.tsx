import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { IconPencil, IconTrash } from '@tabler/icons-react'
import { Modal, RowOptions } from '@/components/common'
import type { IInstallationSite } from '../../types'
import { useServicesRemoveSite } from '../services'
import { ModalSaveSite } from './modal-save-site'

interface SiteContextMenuProps {
  data: IInstallationSite
  refetch: () => void
}

/**
 * @param data o local do card
 * @param refetch recarrega a listagem depois de editar ou remover
 */
const SiteContextMenu = ({ data, refetch }: SiteContextMenuProps) => {
  const [modalEdit, setModalEdit] = useState(false)
  const [modalRemove, setModalRemove] = useState(false)

  const { removeSite, removingSite } = useServicesRemoveSite(data.id)

  const items = useMemo(
    () => [
      {
        Icon: <IconPencil size={14} />,
        label: 'Editar',
        fn: () => setModalEdit(true)
      },
      {
        Icon: <IconTrash size={14} />,
        label: 'Remover',
        fn: () => setModalRemove(true)
      }
    ],
    []
  )

  const handleRemove = () => {
    toast
      .promise(removeSite({ data: {} }), {
        loading: 'Removendo...',
        success:
          data.modemCount > 0
            ? `Local removido. ${data.modemCount} modem(ns) ficaram sem local.`
            : 'Local removido.',
        error: 'Não foi possível remover o local.'
      })
      .then(() => {
        setModalRemove(false)
        refetch()
      })
  }

  return (
    <>
      <RowOptions items={items} />

      <ModalSaveSite
        site={data}
        open={modalEdit}
        onClose={() => setModalEdit(false)}
        onSaved={refetch}
      />

      <Modal
        open={modalRemove}
        title="Remover local"
        text={
          data.modemCount > 0
            ? `${data.modemCount} modem(ns) estão neste local e ficarão sem local. Deseja remover "${data.name}"?`
            : `Deseja remover o local "${data.name}"?`
        }
        confirmText="Remover"
        loading={removingSite}
        onClose={() => setModalRemove(false)}
        onConfirm={handleRemove}
      />
    </>
  )
}

export { SiteContextMenu }
