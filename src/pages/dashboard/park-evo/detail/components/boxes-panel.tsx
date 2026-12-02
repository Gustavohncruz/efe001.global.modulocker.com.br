import { useMemo, useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { IconBox, IconTool } from '@tabler/icons-react'
import {
  DataTable,
  EmptyState,
  Modal,
  SelectionToolbar
} from '@/components/common'
import { useDeviceConsoleStore } from '@/store'
import { useServicesParkEvoRestoreDrivers } from '../../services'
import type { BoxDaLeitura } from '../hooks/use-device-console-data'
import { rotuloDoBox } from '../helpers'
import { selectableBoxColumns } from './box-columns'

interface BoxesPanelProps {
  serialNumber: string
  boxes: BoxDaLeitura[]
}

const BoxesPanel: FC<BoxesPanelProps> = ({ serialNumber, boxes }) => {
  const { selection, box } = useDeviceConsoleStore()
  const { restoreDrivers, restoringDrivers } =
    useServicesParkEvoRestoreDrivers()
  const [confirmando, setConfirmando] = useState(false)
  const columns = useMemo(
    () =>
      selectableBoxColumns({
        selectedTags: selection.selectedTags,
        onToggle: selection.toggleTag
      }),
    [selection.selectedTags, selection.toggleTag]
  )

  const visiveis = selection.selectedTags.filter((tag) =>
    boxes.some((item) => item.tag === tag)
  )
  const violados = boxes.filter(
    (item) => item.tampered && visiveis.includes(item.tag)
  )
  const todos = boxes.length > 0 && visiveis.length === boxes.length

  const normalizar = async () => {
    await toast
      .promise(
        restoreDrivers(
          serialNumber,
          violados.map((item) => item.tag)
        ),
        {
          loading: 'Enviando a normalização...',
          success:
            'Normalização enviada. O resultado de cada box chega no sininho.',
          error: 'Não foi possível enviar a normalização.'
        }
      )
      .then(() => selection.clearTags())
      .catch(() => null)
      .finally(() => setConfirmando(false))
  }

  if (!boxes.length)
    return (
      <EmptyState
        message="Sem leitura de status com os boxes"
        icon={<IconBox size={32} />}
      />
    )

  return (
    <div className="flex flex-col gap-3">
      <SelectionToolbar
        total={boxes.length}
        selectedCount={visiveis.length}
        onToggleAll={() =>
          todos
            ? selection.setTags(
                selection.selectedTags.filter((tag) => !visiveis.includes(tag))
              )
            : selection.setTags(boxes.map((item) => item.tag))
        }
        actions={[
          {
            key: 'normalizar',
            icon: <IconTool size={18} />,
            label: `Normalizar (${violados.length})`,
            color: 'primary',
            available: violados.length > 0 && !restoringDrivers,
            onClick: () => setConfirmando(true)
          }
        ]}
      />

      <DataTable
        data={boxes}
        minWidth={760}
        getRowKey={(item) => String(item.tag)}
        paginated={boxes.length > 20}
        onRowClick={(item) => box.openBox(item.tag)}
        columns={columns}
      />

      <Modal
        open={confirmando}
        title="Normalizar boxes violados"
        size="md"
        onClose={() => setConfirmando(false)}
        onConfirm={normalizar}
        confirmText="Normalizar"
        loading={restoringDrivers}
      >
        <p className="text-[14px]">
          Limpa a marcação de violação de {violados.length} box(es) no
          equipamento: {violados.map(rotuloDoBox).join(', ')}.
        </p>
        <p className="mt-2 text-[14px]">
          O equipamento confere cada box: box com a porta aberta ou sem resposta
          não normaliza. O resultado chega no sininho.
        </p>
      </Modal>
    </div>
  )
}

export { BoxesPanel }
