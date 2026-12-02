import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { IconDevices } from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  DataTable,
  Modal,
  SelectSheet,
  type SelectSheetOption
} from '@/components/common'
import { Button, Checkbox } from '@/components/form'
import { commonHeaders } from '@/helpers/headers'
import type { ICondoModulockerResponse } from '@/pages/condominiums/types'
import type { ILegacyDeliveryRow } from '../types'
import { ConfirmMigrationModal, deliveriesColumns } from './components'
import {
  applyImportResults,
  buildImportPayload,
  buildSummary,
  canReview,
  hasAnyNewQrCode
} from './helpers'
import {
  useServicesGetCondoDevices,
  useServicesLegacyDeliveries
} from './services'

type UndoRedoAction = 'undo' | 'redo'

const UNDO_REDO_TEXT: Record<UndoRedoAction, { title: string; text: string }> = {
  undo: {
    title: 'Desfazer migração',
    text: 'Desfaz o último ajuste de estados feito por esta migração neste Modulocker. Deseja continuar?'
  },
  redo: {
    title: 'Refazer migração',
    text: 'Refaz o ajuste de estados desfeito neste Modulocker. Deseja continuar?'
  }
}

const MigrationsDeliveries = () => {
  const [serialNumber, setSerialNumber] = useState('')
  const [rows, setRows] = useState<ILegacyDeliveryRow[]>([])
  const [notifyMigration, setNotifyMigration] = useState(false)
  const [reviewing, setReviewing] = useState(false)
  const [undoRedo, setUndoRedo] = useState<UndoRedoAction | null>(null)

  const { condoDevicesData, loadingCondoDevices } = useServicesGetCondoDevices()
  const {
    loadLegacyDeliveries,
    importLegacyDeliveries,
    undoLegacyDeliveries,
    redoLegacyDeliveries,
    runningProcedure,
    lookingUp
  } = useServicesLegacyDeliveries()

  const busy = runningProcedure || lookingUp

  const deviceOptions = useMemo<SelectSheetOption[]>(
    () =>
      (condoDevicesData ?? []).map((device: ICondoModulockerResponse) => ({
        value: device.serialNumber,
        title: device.description || device.serialNumber,
        subtitle: device.description ? device.serialNumber : undefined,
        online: device.isOnline
      })),
    [condoDevicesData]
  )

  const changeRow = (
    legacyId: number,
    update: (row: ILegacyDeliveryRow) => ILegacyDeliveryRow
  ) =>
    setRows((current) =>
      current.map((row) => (row.legacyId === legacyId ? update(row) : row))
    )

  const columns = useMemo(() => deliveriesColumns(changeRow), [])

  const summary = useMemo(
    () => buildSummary(rows, notifyMigration),
    [rows, notifyMigration]
  )

  const reload = (device: string) =>
    loadLegacyDeliveries(device).then((loaded) => {
      setRows(loaded)
      setNotifyMigration(false)
    })

  const selectDevice = (device: string) => {
    setSerialNumber(device)
    setRows([])
    toast.promise(reload(device), {
      loading: 'Consultando encomendas do Modulocker...',
      success: 'Encomendas carregadas.',
      error: (error) =>
        error?.message || 'Não foi possível carregar as encomendas.'
    })
  }

  const cancel = () => {
    setSerialNumber('')
    setRows([])
    setNotifyMigration(false)
  }

  const confirmImport = () => {
    setReviewing(false)
    toast.promise(
      importLegacyDeliveries(
        serialNumber,
        buildImportPayload(rows, notifyMigration)
      ).then((response) =>
        setRows((current) => applyImportResults(current, response.items))
      ),
      {
        loading: 'Importando encomendas...',
        success: 'Importação concluída. Confira o resultado por encomenda.',
        error: (error) =>
          error?.message || 'Não foi possível importar as encomendas.'
      }
    )
  }

  const confirmUndoRedo = () => {
    const action = undoRedo

    setUndoRedo(null)
    if (!action) return

    const run =
      action === 'undo' ? undoLegacyDeliveries : redoLegacyDeliveries

    toast.promise(
      run(serialNumber).then((response) =>
        reload(serialNumber).then(() => response)
      ),
      {
        loading: 'Aplicando...',
        success: (response) =>
          response.message ||
          (response.applied ? 'Aplicado.' : 'Nada foi alterado.'),
        error: (error) =>
          error?.message || 'Não foi possível concluir a operação.'
      }
    )
  }

  return (
    <ContentWrapper contentHeader={commonHeaders.migrations.deliveries}>
      <PageContent>
        <SelectSheet
          value={serialNumber}
          options={deviceOptions}
          onChange={selectDevice}
          icon={<IconDevices size={18} />}
          sheetTitle="Selecionar Modulocker"
          placeholder="Selecione o Modulocker"
          searchPlaceholder="Buscar dispositivo..."
          emptyText={
            loadingCondoDevices
              ? 'Carregando dispositivos...'
              : 'Nenhum dispositivo disponível'
          }
          loading={loadingCondoDevices}
          mono
        />

        {serialNumber && (
          <>
            <DataTable
              columns={columns}
              data={rows}
              getRowKey={(row) => String(row.legacyId)}
              loading={busy && rows.length === 0}
              minWidth={1280}
              paginated={false}
              emptyMessage="Nenhuma encomenda legada neste Modulocker."
            />

            <div className="flex flex-col gap-4">
              <Checkbox
                label="Enviar notificação de migração aos destinatários"
                checked={notifyMigration && hasAnyNewQrCode(rows)}
                disabled={!hasAnyNewQrCode(rows)}
                onCheck={() => setNotifyMigration((current) => !current)}
              />
              <div className="flex flex-wrap justify-end gap-3">
                <Button
                  label="Recarregar lista"
                  variant="outline"
                  disabled={busy}
                  onClick={() => selectDevice(serialNumber)}
                />
                <Button
                  label="Desfazer"
                  variant="outline"
                  disabled={busy}
                  onClick={() => setUndoRedo('undo')}
                />
                <Button
                  label="Refazer"
                  variant="outline"
                  disabled={busy}
                  onClick={() => setUndoRedo('redo')}
                />
                <Button label="Cancelar" variant="outline" onClick={cancel} />
                <Button
                  label="Revisar e confirmar"
                  disabled={busy || !canReview(rows)}
                  onClick={() => setReviewing(true)}
                />
              </div>
            </div>
          </>
        )}

        <ConfirmMigrationModal
          open={reviewing}
          summary={summary}
          onClose={() => setReviewing(false)}
          onConfirm={confirmImport}
        />
        <Modal
          open={undoRedo !== null}
          title={undoRedo ? UNDO_REDO_TEXT[undoRedo].title : ''}
          text={undoRedo ? UNDO_REDO_TEXT[undoRedo].text : ''}
          onClose={() => setUndoRedo(null)}
          onConfirm={confirmUndoRedo}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default MigrationsDeliveries
