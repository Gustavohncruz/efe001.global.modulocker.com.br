import { useState } from 'react'
import { useFormikContext } from 'formik'
import toast from 'react-hot-toast'
import {
  IconArrowDown,
  IconArrowUp,
  IconListDetails,
  IconPlus,
  IconTrash
} from '@tabler/icons-react'
import { DataTable, IconButton, Modal } from '@/components/common'
import { FormTitle, Select } from '@/components/form'
import type { MaintenanceComplement, MaintenanceDraft } from '@/services/legacy'
import type { ILegacyMaintenanceCatalogItem } from '../../types'
import { catalogOptions } from '../helpers'

export const ComplementsField = ({
  complementTypes
}: {
  complementTypes?: ILegacyMaintenanceCatalogItem[]
}) => {
  const { values, setFieldValue } = useFormikContext<MaintenanceDraft>()
  const [adding, setAdding] = useState(false)
  const [typeId, setTypeId] = useState('')
  const [removing, setRemoving] = useState<number | null>(null)
  const complements = values.complements

  const change = (next: MaintenanceComplement[]) =>
    setFieldValue('complements', next)

  const add = () => {
    if (!typeId) return
    const id = Number(typeId)
    if (complements.some((item) => item.typeId === id)) {
      toast.error('Tipo de complemento já cadastrado')
      return
    }
    const name = complementTypes?.find((type) => type.id === id)?.name ?? ''
    change([...complements, { typeId: id, name, originalId: null }])
    closeAdd()
  }

  const closeAdd = () => {
    setAdding(false)
    setTypeId('')
  }

  const move = (index: number, offset: -1 | 1) => {
    const next = [...complements]
    const [item] = next.splice(index, 1)
    next.splice(index + offset, 0, item)
    change(next)
  }

  const remove = () => {
    if (removing === null) return
    change(complements.filter((_, index) => index !== removing))
    setRemoving(null)
  }

  return (
    <>
      <FormTitle title="Complementos" icon={<IconListDetails size={20} />} />
      <div>
        <DataTable<MaintenanceComplement>
          data={complements}
          getRowKey={(item) => String(item.typeId)}
          paginated={false}
          animateRows
          minWidth={0}
          emptyMessage="Nenhum complemento cadastrado"
          headerAction={
            <IconButton
              aria-label="Incluir complemento"
              onClick={() => setAdding(true)}
            >
              <IconPlus size={18} />
            </IconButton>
          }
          columns={[
            {
              id: 'order',
              header: 'Ordem',
              width: 80,
              align: 'center',
              cell: (_, index) => index + 1
            },
            {
              id: 'name',
              header: 'Descrição',
              cell: (item) => item.name || '-'
            }
          ]}
          renderRowAction={(item) => {
            const index = complements.indexOf(item)
            return (
              <div className="flex items-center gap-1">
                <IconButton
                  aria-label={`Subir ${item.name}`}
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                >
                  <IconArrowUp size={16} />
                </IconButton>
                <IconButton
                  aria-label={`Descer ${item.name}`}
                  disabled={index === complements.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <IconArrowDown size={16} />
                </IconButton>
                <IconButton
                  aria-label={`Excluir ${item.name}`}
                  onClick={() => setRemoving(index)}
                >
                  <IconTrash size={16} />
                </IconButton>
              </div>
            )
          }}
        />
      </div>
      <Modal
        open={adding}
        title="Incluir complemento"
        Icon={<IconPlus size={24} />}
        confirmText="Incluir"
        onClose={closeAdd}
        onConfirm={add}
      >
        <Select
          label="Tipo de complemento"
          value={typeId}
          onChange={setTypeId}
          options={catalogOptions(complementTypes)}
        />
      </Modal>
      <Modal
        open={removing !== null}
        title="Excluir complemento"
        text={`Deseja realmente excluir o complemento "${
          removing !== null ? complements[removing]?.name : ''
        }"?`}
        Icon={<IconTrash size={24} />}
        confirmText="Excluir"
        onClose={() => setRemoving(null)}
        onConfirm={remove}
      />
    </>
  )
}
