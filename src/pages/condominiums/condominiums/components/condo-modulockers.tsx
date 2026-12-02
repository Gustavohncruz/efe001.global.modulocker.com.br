import { useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import {
  IconCube,
  IconDeviceGamepad3,
  IconEdit,
  IconSettings,
  IconUnlink
} from '@tabler/icons-react'
import {
  DataTable,
  Modal,
  RowOptions,
  SectionTitle,
  StatusBadge,
  type DataTableColumn
} from '@/components/common'
import { Button } from '@/components/form'
import { withFinishNotice } from '@/helpers/platform-notifications'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import { MODULOCKER_ROUTES } from '../../helpers'
import type { ICondoScanModulocker, ResidentPlatform } from '../../types'
import { useServicesCondoModulockers } from '../services'
import { ModalCondoModulocker } from './modal-condo-modulocker'

interface CondoModulockersProps {
  condoId: string
  platform: ResidentPlatform
}

type Dialog =
  | { kind: 'link' }
  | { kind: 'edit' | 'unlink'; modulocker: ICondoScanModulocker }

const columns: DataTableColumn<ICondoScanModulocker>[] = [
  {
    id: 'serialNumber',
    header: 'Número de Série',
    width: 200,
    cellClassName: 'font-mono',
    cell: (row) => row.serialNumber
  },
  {
    id: 'description',
    header: 'Descrição',
    cell: (row) => row.description || '-'
  },
  {
    id: 'state',
    header: 'Situação',
    width: 120,
    cell: (row) => (
      <StatusBadge dot tone={row.state === 'active' ? 'success' : 'error'}>
        {row.state === 'active' ? 'Ativo' : 'Inativo'}
      </StatusBadge>
    )
  }
]

const CondoModulockers: FC<CondoModulockersProps> = ({
  condoId,
  platform
}) => {
  const navigate = useNavigate()
  const origin = useCurrentPathWithFilters()
  const routes =
    platform === 'new' ? MODULOCKER_ROUTES.new : MODULOCKER_ROUTES.legacy

  const [dialog, setDialog] = useState<Dialog | null>(null)

  const {
    condoModulockers,
    getCondoModulockers,
    linkModulocker,
    updateModulocker,
    unlinkModulocker,
    loadingCondoModulockers,
    refreshingCondoModulockers,
    savingCondoModulocker
  } = useServicesCondoModulockers(condoId, platform)

  const notice = (message: string) =>
    platform === 'new' ? withFinishNotice(message) : message

  const run = (action: Promise<unknown>, success: string) =>
    toast
      .promise(action, {
        loading: 'Salvando...',
        success: notice(success),
        error: (error: Error) =>
          error?.message || 'Falha ao salvar o modulocker.'
      })
      .then(() => {
        setDialog(null)
        void getCondoModulockers()
      })

  const openControlPanel = (modulocker: ICondoScanModulocker) =>
    navigate(`${routes.controlPanel}/${modulocker.serialNumber}`, {
      state: { from: origin }
    })

  const handleConfirm = (value: string) => {
    if (dialog?.kind === 'link')
      return run(linkModulocker(value), 'Modulocker vinculado!')
    if (dialog?.kind === 'edit')
      return run(
        updateModulocker(dialog.modulocker, value),
        'Modulocker atualizado!'
      )
  }

  return (
    <section className="flex flex-col gap-3">
      <SectionTitle
        title="Modulockers"
        icon={<IconCube size={20} />}
        action={
          <Button
            label="+ Vincular"
            onClick={() => setDialog({ kind: 'link' })}
          />
        }
      />

      <DataTable<ICondoScanModulocker>
        columns={columns}
        data={condoModulockers}
        getRowKey={(row) => row.id}
        loading={loadingCondoModulockers || refreshingCondoModulockers}
        skeletonCount={2}
        emptyMessage="Nenhum modulocker vinculado."
        onRowClick={openControlPanel}
        renderRowAction={(row) => (
          <RowOptions
            items={[
              {
                Icon: <IconSettings size={14} />,
                label: 'Painel de Controle',
                fn: () => openControlPanel(row)
              },
              {
                Icon: <IconDeviceGamepad3 size={14} />,
                label: routes.commandsLabel,
                fn: () => navigate(`${routes.commands}/${row.serialNumber}`)
              },
              {
                Icon: <IconEdit size={14} />,
                label: 'Editar',
                fn: () => setDialog({ kind: 'edit', modulocker: row })
              },
              {
                Icon: <IconUnlink size={14} />,
                label: 'Remover',
                fn: () => setDialog({ kind: 'unlink', modulocker: row })
              }
            ]}
          />
        )}
      />

      <ModalCondoModulocker
        open={dialog?.kind === 'link' || dialog?.kind === 'edit'}
        mode={dialog?.kind === 'edit' ? 'edit' : 'link'}
        initialValue={
          dialog?.kind === 'edit' ? dialog.modulocker.description : ''
        }
        loading={savingCondoModulocker}
        onClose={() => setDialog(null)}
        onConfirm={handleConfirm}
      />

      <Modal
        open={dialog?.kind === 'unlink'}
        title="Remover Modulocker"
        text={
          dialog?.kind === 'unlink'
            ? `Remover o modulocker ${dialog.modulocker.serialNumber} deste condomínio?`
            : ''
        }
        size="sm"
        loading={savingCondoModulocker}
        onClose={() => setDialog(null)}
        onConfirm={() =>
          dialog?.kind === 'unlink' &&
          run(unlinkModulocker(dialog.modulocker), 'Modulocker removido!')
        }
      />
    </section>
  )
}

export { CondoModulockers }
