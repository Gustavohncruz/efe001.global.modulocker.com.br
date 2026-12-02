import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { IconPencil, IconTrash } from '@tabler/icons-react'
import { Modal, RowOptions } from '@/components/common'
import type { INetworkAsset } from '@/pages/network-devices/types'
import { useServicesRemoveAsset } from '../services'
import { assetKindLabel } from './labels'
import { ModalSaveAsset } from './modal-save-asset'

interface AssetContextMenuProps {
  data: INetworkAsset
  refetch: () => void
}

/**
 * @param data o equipamento do card
 * @param refetch recarrega a listagem depois de editar ou remover
 */
const AssetContextMenu = ({ data, refetch }: AssetContextMenuProps) => {
  const [modalEdit, setModalEdit] = useState(false)
  const [modalRemove, setModalRemove] = useState(false)

  const { removeAsset, removingAsset } = useServicesRemoveAsset(data.id)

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

  const name =
    [data.brand, data.model].filter(Boolean).join(' ') ||
    assetKindLabel[data.kind]

  const handleRemove = () => {
    toast
      .promise(removeAsset({ data: {} }), {
        loading: 'Removendo...',
        success: 'Equipamento removido do inventário.'
      })
      .then(() => {
        setModalRemove(false)
        refetch()
      })
      .catch(() => undefined)
  }

  return (
    <>
      <RowOptions items={items} />

      <ModalSaveAsset
        asset={data}
        open={modalEdit}
        onClose={() => setModalEdit(false)}
        onSaved={refetch}
      />

      <Modal
        open={modalRemove}
        title="Remover equipamento"
        text={
          data.installedAt
            ? `"${name}" está montado como "${data.installedAt.name}". Retire-o da topologia antes de remover do inventário.`
            : `Deseja remover "${name}" do inventário?`
        }
        confirmText="Remover"
        loading={removingAsset}
        onClose={() => setModalRemove(false)}
        onConfirm={handleRemove}
      />
    </>
  )
}

export { AssetContextMenu }
